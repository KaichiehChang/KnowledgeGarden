---
layout: default
title: Ownership and Borrowing
---

# Ownership and Borrowing

Rust uses an ownership-based model to manage memory without relying on a garbage collector. This model follows the principle of Resource Acquisition Is Initialization (RAII), widely used in modern C++, by associating resource acquisition with value initialization and resource release with value destruction. This approach applies not only to memory but also to other resources, such as files and network sockets.

Rust enforces ownership, borrowing, and lifetime rules at compile time, providing memory safety in safe Rust without requiring a general runtime ownership-tracking mechanism. However, operations such as allocating memory, cloning values, and releasing resources still incur runtime costs.

## Ownership

Ownership is a set of rules governing how values are owned, how ownership is transferred, and when values are destroyed. These rules determine which part of a program is responsible for managing a value and its associated resources.

### Stack and Heap

Both the stack and the heap are used to store data during program execution, but they manage memory differently.

- **Stack:** Memory is typically organized into stack frames associated with function calls. These frames follow a last-in, first-out (LIFO) order. Allocating and releasing stack space is generally inexpensive.
- **Heap:** Memory can be dynamically allocated at runtime. An allocation is accessed through a pointer and remains allocated until it is released. The allocator manages the available memory rather than following the stack's LIFO order.

A value can contain a pointer to a heap allocation. For example, a local `String` typically has its metadata on the stack and its text buffer on the heap.

Having a size known at compile time does not imply that a value must be stored on the stack. A fixed-size value can also be stored on the heap, and the compiler may keep local values in registers or optimize their storage away entirely. Ownership rules apply regardless of where a value is stored.

### Ownership Rules

The basic ownership model follows three rules:

- Every value has an owner.
- A value has only one owner at a time unless shared ownership is explicitly used.
- When an owner reaches the end of its drop scope, the value is dropped unless ownership has already been transferred elsewhere.

Rust supports shared ownership through types such as `Rc<T>` and `Arc<T>`. These types manage the lifetime of their shared data through reference counting. They will be discussed separately.

### The `String` Type as an Example

`String` is an owned, growable string type that stores UTF-8 encoded text in a dynamically allocated buffer on the heap. It provides a practical example of ownership because it is responsible for managing its own buffer.

```rust
let mut text = String::from("Hello");
text.push_str(", World!");

println!("{text}"); // Hello, World!
```

`String::from()` creates a `String` and allocates memory for its contents. The `push_str()` method appends text to the existing string. If the current capacity is insufficient, the buffer is reallocated to accommodate the additional data.

The binding is declared with `mut` because `push_str()` modifies the existing `String` through a mutable reference.

Since `String` manages dynamically allocated memory, it is necessary to determine who owns that memory, how ownership can be transferred, and when the memory should be released. These are the responsibilities addressed by Rust's ownership rules.

### Memory Allocation and Deallocation

A string literal such as `"hello"` refers to immutable UTF-8 data available for the entire program. It does not require a new heap allocation each time the literal is used.

In contrast, `String` owns a growable buffer. Its required capacity may change during execution, so it obtains memory from an allocator when necessary. For example, `String::from("hello")` creates an owned string by allocating a buffer and copying the literal's bytes into it. An empty `String` does not necessarily allocate memory.

Memory management strategies differ across languages:

- Languages such as Java, C#, Go, JavaScript, and Ruby typically use garbage collection to reclaim memory occupied by objects that are no longer reachable. Garbage collection incurs runtime work, but its actual performance impact depends on the implementation and workload.
- In C, programmers generally manage dynamically allocated memory explicitly, for example through `malloc()` and `free()`.
- C++ supports explicit memory management, while modern C++ encourages the use of RAII (Resource Acquisition Is Initialization), a resource management idiom that automates resource cleanup through object destruction. Standard containers and smart pointers are common examples of types that follow this idiom.
- Rust uses ownership and deterministic destruction during normal scope exit to manage resources without requiring a tracing garbage collector.

```rust
{
    let text = String::from("hello");
    println!("{text}");
} // text is dropped, releasing its heap allocation.
```

At the end of the block, `text` leaves its scope. Because it still owns the string, Rust runs the corresponding destructor logic and releases the buffer.

For types implementing the `Drop` trait, destruction invokes their `drop()` method. Rust also automatically drops the fields of composite values as appropriate. Not every type implements `Drop`, and dropping a value does not necessarily involve releasing heap memory.

Destruction can also release other resources, such as file handles or locks. This approach is similar to RAII in C++: an owning value manages the lifetime of its resources, and its destruction performs the necessary cleanup.

To explicitly end ownership before the end of a scope, a value can be passed to `std::mem::drop()`:

```rust
let text = String::from("hello");
drop(text);
// text can no longer be used.
```

The `drop()` function consumes the value. It is different from the `Drop::drop()` method, which is invoked by Rust's destruction mechanism and cannot be called directly.

Ownership prevents many memory-safety errors, but it does not guarantee that memory leaks are impossible. For example, a reference-counting cycle can prevent an allocation from being released.

### Move Semantics

Consider assigning a `String` to another binding:

```rust
let text1 = String::from("Hi!");
let text2 = text1;

println!("{text2}");
// println!("{text1}"); // Compile-time error: use of a moved value.
```

A `String` can be represented conceptually by three pieces of metadata:

- **Pointer:** The address of its text buffer.
- **Length:** The number of bytes currently used by the text.
- **Capacity:** The number of bytes that the buffer can hold without another allocation.

Before the move:

```text
text1                             Heap buffer
+------------------+
| pointer          | ------------> [ H | i | ! ]
| length   = 3     |
| capacity >= 3    |
+------------------+
```

After the move:

```text
text1 (moved; no longer usable)

text2                             Same heap buffer
+------------------+
| pointer          | ------------> [ H | i | ! ]
| length   = 3     |
| capacity >= 3    |
+------------------+
```

The assignment transfers ownership of the `String` to `text2` without duplicating its heap buffer. `text1` is no longer initialized with a usable value, so it cannot be read unless it is reinitialized. Only `text2` is responsible for releasing the buffer, preventing the double free that could occur if both bindings independently owned the same buffer.

This operation is called a **move**. Although a move may involve transferring the value's representation, it is not a shallow copy that leaves two independently usable owners. The compiler may also eliminate the physical transfer when possible. Moving a `String` does not require relocating the text bytes in the heap.

### Assignment and Destruction

Assigning a new value to an already initialized binding drops the previous value before storing the replacement.

```rust
let mut text = String::from("Hi!");
text = String::from("Hello");

println!("{text}");
```

In this example:

1. The first `String` owns a buffer containing `"Hi!"`.
2. The right-hand expression creates a new `String` containing `"Hello"`.
3. The old `String` is dropped, releasing its buffer.
4. The new `String` becomes the value owned by `text`.

The right-hand side is evaluated before the old value is dropped. This behavior applies to initialized values generally, not only to values that own heap memory. If the old value has already been moved out, there is no old value to drop.

### Copy Semantics

Unlike `String`, some types can be implicitly duplicated:

```rust
let a = 5;
let b = a;

println!("{a}, {b}"); // 5, 5
```

Here, both bindings remain usable because `i32` implements the `Copy` trait. Assigning `a` to `b` duplicates its value rather than making `a` unusable.

`Copy` is a marker trait that permits implicit copying of a value's representation. Whether a type supports `Copy` is determined by its type, not by whether the particular value is stored on the stack or the heap.

Examples of types implementing `Copy` include:

- Integer and floating-point types, `bool`, and `char`.
- Shared references (`&T`). Copying a reference does not copy its referent.
- Arrays and tuples whose elements all implement `Copy`.

Mutable references (`&mut T`) do not implement `Copy` because duplicating them would undermine exclusive access.

A custom type can implement `Copy` only if all its fields implement `Copy` and the type itself does not implement `Drop`. Implicitly duplicating a value that owns a heap allocation, for example, could create two owners responsible for releasing the same resource.

Developers can choose whether to implement `Copy` for their own eligible types. However, the copying behavior is defined by Rust and cannot be customized.

### Explicit Cloning

The `Clone` trait provides an explicit way to duplicate a value according to the behavior defined by its type.

```rust
let text1 = String::from("Good");
let text2 = text1.clone();

println!("{text1}, {text2}");
```

For `String`, `clone()` creates an independent string with its own buffer containing the same text. Both strings remain usable, and changing one does not change the other. This is a deep copy of the string's contents and may involve allocation and copying bytes.

Unlike implicit copying, calling `clone()` makes the duplication explicit in the source code. However, `Clone` does not always mean a deep copy. For example, cloning an `Rc<T>` creates another owning handle to the same shared data rather than duplicating the data itself.

Every type implementing `Copy` must also implement `Clone`, but a type implementing `Clone` does not necessarily implement `Copy`.

| Operation | Original binding remains usable | Behavior |
| --- | --- | --- |
| Move (`let b = a;`, for a non-`Copy` type) | No, unless reinitialized | Transfers ownership of the value |
| Implicit copy (`let b = a;`, for a `Copy` type) | Yes | Duplicates the value using fixed bitwise copying semantics |
| Explicit clone (`let b = a.clone();`) | Yes | Duplicates the value according to its `Clone` implementation |

### Ownership and Functions

Passing a value by value to a function follows the same move and copy rules as binding it to another variable.

```rust
fn main() {
    let text = String::from("placeholder");
    take_ownership(text);
    // text has been moved and cannot be used here.

    let x = 5;
    make_copy(x);
    println!("{x}"); // x is still usable.
}

fn take_ownership(text: String) {
    println!("{text}");
} // text is dropped here because the function owns it.

fn make_copy(value: i32) {
    println!("{value}");
} // The copied integer leaves scope; no resource cleanup is needed.
```

The first function takes ownership of the `String`. Unless it transfers ownership elsewhere, the string is dropped when the function's parameter leaves scope. The second function receives a copy of the integer, leaving the caller's value unchanged.

### Return Values and Ownership

Returning an owned, non-`Copy` value can also transfer ownership to the caller.

```rust
fn main() {
    let text1 = gives_ownership();
    let text2 = String::from("cake");
    let text3 = takes_and_gives_ownership(text2);

    println!("{text1}, {text3}");
}

fn gives_ownership() -> String {
    let text = String::from("gift");
    text
}

fn takes_and_gives_ownership(text: String) -> String {
    text
}
```

In `gives_ownership()`, ownership of the local string is transferred to the caller. In `takes_and_gives_ownership()`, the function receives ownership of the argument and then transfers it back through its return value. Neither string is destroyed at the end of its respective function because ownership has been transferred out.

If a function takes ownership of a value and the caller still needs that value, the function can return it together with its result:

```rust
fn main() {
    let text = String::from("Resource");
    let (text, length) = calculate_length(text);

    println!("{text}: {length} bytes");
}

fn calculate_length(text: String) -> (String, usize) {
    let length = text.len();
    (text, length)
}
```

The new `text` binding shadows the original binding and owns the returned string. The function returns both the string and its length in bytes.

Returning the original value every time it is needed by the caller is cumbersome, especially when a function only needs to inspect or temporarily modify it. Rust provides references for these situations.

## References and Borrowing

A reference allows access to an existing value without taking ownership of that value. Creating a reference is called **borrowing**.

Rust distinguishes two basic kinds of references:

| Type | Name | Access |
| --- | --- | --- |
| `&T` | Shared (immutable) reference | Shared access; normally cannot modify the referenced value |
| `&mut T` | Mutable reference | Exclusive access; can modify the referenced value |

The `&` operator creates a shared reference, while `&mut` creates a mutable reference. In a type such as `&String`, the `&` is part of the reference type.

Unlike raw pointers, valid Rust references must refer to valid data for their lifetimes. Safe Rust checks that references are not used after the referenced data becomes invalid.

### Shared References

```rust
fn main() {
    let text = String::from("Resource");
    let length = calculate_length(&text);

    println!("{text}: {length} bytes");
}

fn calculate_length(text: &String) -> usize {
    text.len()
}
```

`&text` borrows the caller's `String`. The function receives a reference to that value instead of taking ownership of the string. When the function returns, the caller still owns the string; ending the borrow does not destroy the referenced value.

A shared reference normally does not allow modification of the referenced data, even if the original binding was declared with `mut`. Types supporting interior mutability provide controlled exceptions, which are a separate topic.

For functions that only need to inspect string contents, `&str` is generally a more flexible parameter type than `&String`, as explained in the Slices section.

### Mutable References

A mutable reference provides exclusive access to a borrowed value, allowing it to be modified without transferring ownership.

```rust
fn main() {
    let mut text = String::from("first");
    change(&mut text);

    println!("{text}"); // first, next
}

fn change(text: &mut String) {
    text.push_str(", next");
}
```

The two uses of `mut` serve different purposes:

- `let mut text` allows the local owned value to be modified and mutably borrowed.
- `&mut String` is a reference type granting exclusive, mutable access to a `String`.

The parameter binding in `change()` does not need to be declared as `mut text`, because the function modifies the referenced string rather than reassigning the reference itself.

### Borrowing Rules

For ordinary borrows of the same data, Rust permits either shared access through multiple shared references or exclusive access through a mutable reference. Conflicting accesses cannot overlap.

The following example does not compile because both mutable references are used after the second borrow is created:

```rust
let mut text = String::from("hello");

let first = &mut text;
let second = &mut text; // Error: a conflicting mutable borrow.

println!("{first}, {second}");
```

Similarly, shared and mutable borrows of the same data cannot overlap when they conflict:

```rust
let mut text = String::from("hello");

let first = &text;
let second = &text;
let third = &mut text; // Error: conflicting shared borrows.

println!("{first}, {second}, {third}");
```

While a value is borrowed, the owner must also respect the borrow. For example, it cannot move or destroy the value if a reference to it is still needed later.

These restrictions concern overlapping access to the same data, not the total number of references in a lexical scope.

### Borrow Lifetimes and Scope

A reference's lifetime describes the period during which its referenced data must remain valid. It is not necessarily identical to the lexical scope of the binding holding the reference.

Rust's borrow checker can often determine that a borrow ends before the enclosing block ends, once the reference is no longer needed. This behavior is known as non-lexical lifetimes (NLL).

```rust
let mut text = String::from("hello");

let first = &text;
let second = &text;
println!("{first} and {second}");
// Neither shared reference is used again.

let third = &mut text; // Allowed: the earlier borrows have ended.
third.push_str(" world");
println!("{third}");
```

The bindings `first` and `second` are still within their lexical scope when `third` is created. However, their shared borrows no longer need to remain active. If either reference were used again after the mutable borrow began, the compiler could reject the code because the borrows would overlap.

Detailed lifetime annotations and the rules for relating input and output lifetimes are separate topics.

### Data Races

The borrowing restrictions help prevent data races and other invalid memory accesses.

A data race occurs when:

- Multiple threads perform conflicting accesses to the same memory location.
- At least one access is a write.
- At least one of the accesses is non-atomic, and the conflicting accesses are not properly ordered through synchronization.

Data races result in undefined behavior. Rust's ownership and borrowing model, together with its thread-safety rules, prevents data races in safe Rust.

A data race is a specific kind of concurrency error. A race condition is a broader concept in which program behavior depends on the timing or ordering of events. Safe Rust does not prevent all race conditions or other logical concurrency bugs.

### Dangling References

A dangling reference would refer to data that is no longer valid, for example after the data has been destroyed. Safe Rust prevents such references from being created or used.

The following function does not compile:

```rust
fn dangling() -> &'static String {
    let text = String::from("hello");
    &text
}
```

The return type promises a reference valid for the entire program (`'static`). The local `String` is dropped when the function returns. No lifetime annotation can make that local string survive the function's return.

One solution is to return the owned value instead:

```rust
fn create_string() -> String {
    let text = String::from("hello");
    text
}
```

Ownership is transferred to the caller, so the string remains valid until its new owner drops it.

### Summary of Reference Rules

- Shared borrows may overlap with other shared borrows of the same data.
- Mutable borrows require exclusive access to the borrowed data.
- References must remain valid throughout their lifetimes.

These rules allow data to be accessed without transferring ownership while preventing invalid access in safe Rust.

## Slices

A slice is a dynamically sized view of a contiguous sequence of elements. The slice types `str` and `[T]` are usually accessed through references such as `&str` and `&[T]`. Such borrowed slices provide access to existing data without owning or copying it.

A slice reference carries both a pointer to the beginning of the selected data and its length. This allows it to describe a portion of a collection independently of the collection's full size.

### String Slices

A string slice (`&str`) is a shared reference to valid UTF-8 text.

```rust
let text = String::from("Hello World");

let first = &text[0..5];
let second = &text[6..11];

println!("{first}, {second}"); // Hello, World
```

A range of the form `start..end` represents the half-open interval `[start, end)`. The length of the selected range is `end - start`.

```text
Byte index:  0   1   2   3   4   5   6   7   8   9  10
Buffer:     [H] [e] [l] [l] [o] [ ] [W] [o] [r] [l] [d]
             |---------------|       |---------------|
             first:  0..5            second: 6..11
```

The range syntax also supports omitted bounds:

| Expression | Equivalent expression |
| --- | --- |
| `&text[..5]` | `&text[0..5]` |
| `&text[6..]` | `&text[6..text.len()]` |
| `&text[..]` | `&text[0..text.len()]` |
| `&text[0..=4]` | `&text[0..5]` |

String slice indices represent **byte offsets**. For `start..end`, the bounds must satisfy `start <= end <= text.len()` and both must fall on UTF-8 character boundaries. For an inclusive end (`..=end`), the boundary check applies to `end + 1`. Invalid ranges cause a panic when used for indexing.

```rust
let text = "éclair";
let first = &text[..2]; // "é" occupies two bytes in UTF-8.
// let invalid = &text[..1]; // Panics: index 1 is not a character boundary.
```

### Finding the First Word

A string slice can return a portion of a string without copying it or returning a standalone index that might later become invalid.

```rust
fn find_first_word(text: &String) -> &str {
    let bytes = text.as_bytes();

    for (index, &byte) in bytes.iter().enumerate() {
        if byte == b' ' {
            return &text[..index];
        }
    }

    &text[..]
}
```

`as_bytes()` returns a borrowed byte slice (`&[u8]`). The function searches for the first ASCII space and returns a string slice ending just before it. If no space is found, it returns a slice of the entire string.

This byte-based search also works with valid UTF-8 text because an ASCII space byte cannot occur inside a multibyte UTF-8 character. However, the function only recognizes the ASCII space as a separator; it does not handle all Unicode whitespace or skip leading spaces.

### Slices and Borrowing Rules

A slice remains subject to the same borrowing rules as other references. The compiler ensures that the original string cannot be modified in a conflicting way while a borrowed slice is still needed.

```rust
let mut text = String::from("Hello World");
let word = find_first_word(&text);

text.clear(); // Error: cannot mutably borrow text while word is still needed.
println!("{word}");
```

`clear()` requires a mutable reference to the string, while `word` still holds a shared borrow of its contents. Since the slice is used afterward, the compiler rejects the conflicting borrow.

Although `clear()` sets the string's length to zero without releasing its allocated capacity, it still changes the string through a mutable borrow. The restriction is based on borrowing rules, not on whether an allocation is actually released.

If `word` is last used before the call to `clear()`, the operation is allowed:

```rust
let mut text = String::from("Hello World");
let word = find_first_word(&text);

println!("{word}");
text.clear(); // Allowed: the shared borrow is no longer needed.
```

### String Literals as Slices

```rust
let text = "Hello, World";
```

A string literal has type `&'static str`, which is a shared string slice whose underlying data is valid for the entire program. The literal's text is typically embedded in the compiled binary.

The text cannot be modified through this shared reference. However, the binding itself can be made mutable and assigned a reference to another string literal:

```rust
let mut text = "Hello";
text = "World"; // Changes the reference, not the original literal's bytes.
```

The `'static` lifetime describes the validity of the referenced data, not the scope of the local binding `text`. Not every `&str` has a `'static` lifetime; a slice borrowed from a local `String`, for example, is limited by the validity of that string and its borrow.

### String Slices as Function Parameters

A function that only needs to inspect string contents should generally accept `&str` rather than `&String`.

The previous example can be written as:

```rust
fn find_first_word(text: &str) -> &str {
    for (index, &byte) in text.as_bytes().iter().enumerate() {
        if byte == b' ' {
            return &text[..index];
        }
    }

    text
}

fn main() {
    let owned = String::from("Hello World");
    let literal = "Rust programming";

    println!("{}", find_first_word(&owned));
    println!("{}", find_first_word(literal));
    println!("{}", find_first_word(&owned[6..]));
}
```

Rust can implicitly convert `&String` to `&str` through **deref coercion** because `String` implements `Deref<Target = str>`. The conversion borrows the existing text without allocating another string or copying its contents.

Using `&str` makes the interface more general when only text access is required. The function can accept borrowed `String` values, string literals, and existing string slices. If an operation specifically needs `String`'s ownership or capacity-management functionality, a different parameter type may be appropriate.

The returned reference borrows from the input text. Rust infers this relationship through lifetime elision because there is only one input reference lifetime in the function signature.

### Other Slices

Slices can also reference contiguous elements of an array or a vector.

```rust
let values = [0, 1, 2, 3, 4, 5];
let slice: &[i32] = &values[1..3];

assert_eq!(slice, [1, 2]);
```

The type `[T]` represents a slice of elements of type `T`, and `&[T]` is a shared reference to such a slice. Unlike string slice indices, which represent byte offsets, array and vector slice indices represent element positions.

A mutable slice can also be created using `&mut [T]`:

```rust
let mut values = [0, 1, 2, 3, 4, 5];
let slice: &mut [i32] = &mut values[1..3];

slice[0] = 10;
assert_eq!(values, [0, 10, 2, 3, 4, 5]);
```

The slice provides mutable access to part of the original array without copying its elements. The usual borrowing restrictions still apply.

Slices require a contiguous sequence of elements of the same type. Tuples cannot be sliced directly, even when all their fields have the same type, because tuples are not arrays or slice-indexable collections.

## References

- [The Rust Programming Language: Understanding Ownership](https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html)
- [The Rust Reference: Destructors](https://doc.rust-lang.org/reference/destructors.html)
- [The Rust Standard Library: Copy](https://doc.rust-lang.org/std/marker/trait.Copy.html)
- [The Rust Standard Library: Clone](https://doc.rust-lang.org/std/clone/trait.Clone.html)
- [The Rust Standard Library: String](https://doc.rust-lang.org/std/string/struct.String.html)
- [The Rust Standard Library: str](https://doc.rust-lang.org/std/primitive.str.html)
- [The Rustonomicon: Races](https://doc.rust-lang.org/nomicon/races.html)

---

[Back to Rust]({{ '/topics/programming-languages/rust/' | relative_url }})
