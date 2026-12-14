---
layout: default
title: Variables and Mutability
---

# Variables and Mutability

## Variables

A variable binding associates a name with a value. In Rust, bindings declared with `let` are immutable by default. Once initialized, an immutable binding cannot be reassigned. Use `mut` to explicitly allow reassignment or mutation through the binding.

```rust
let number = 5;
let mut counter = 0;
counter += 1;
```

A binding can also be declared before it is initialized, provided that it is initialized before use.

```rust
let number: i32;
number = 5;
println!("{number}");
```

Rust convention uses `snake_case` for variable names, with lowercase letters and underscores separating words. Immutability by default makes unintended changes easier for the compiler to detect and helps communicate which values are expected to change.

### Variable Scope

The scope of a variable binding determines where it can be accessed by its name. A local variable binding introduced by a `let` statement enters scope after that statement and remains in scope until the end of its enclosing block.

```rust
{
    // message is not in scope here.
    let message = "Hello World";

    // message is in scope here.
    println!("{message}");
}

// message is no longer in scope.
```

Bindings declared in an outer scope can be accessed from nested blocks unless they are shadowed. However, bindings declared within an inner block cannot be accessed from outside that block.

```rust
let outer = 10;

{
    let inner = 20;
    println!("{outer}, {inner}");
}

println!("{outer}");
// println!("{inner}"); // Compilation error
```

Scope determines the visibility of a binding's name. It does not necessarily determine the lifetime or storage duration of the associated value.

## Constants

Constants and immutable variable bindings both prevent reassignment, but they are different language constructs. A constant is declared with `const`, requires an explicit type annotation, and must be initialized with an expression that can be evaluated at compile time.

```rust
const THREE_HOURS_IN_SECONDS: u32 = 60 * 60 * 3;
```

Constants conventionally use uppercase letters with underscores separating words.

| Property | Variable binding | Constant |
| --- | --- | --- |
| Declaration | `let` | `const` |
| Type annotation | Often inferred | Required |
| Initial value | May be computed at runtime | Must be a constant expression |
| Mutability | Immutable by default; mutable with `mut` | Always immutable |
| Declaration scope | Local binding | Module or block |

### Scope and Storage

A constant's scope determines where its name can be accessed. However, its scope does not determine when memory is allocated or released.

```rust
fn main() {
    const LIMIT: u32 = 100;
    println!("{LIMIT}");
}
```

In this example, `LIMIT` is accessible within the scope of `main`.

The value of a constant is evaluated at compile time. The compiler can substitute the constant's value directly wherever it is used, rather than storing the value at a dedicated memory location.

Therefore, a constant is not guaranteed to have a unique or fixed memory address.

## Shadowing

Shadowing occurs when a new binding is introduced with the same name as an existing binding. The new binding takes precedence when that name is used. If the new binding belongs to an inner scope, the outer binding becomes accessible by its name again when the inner scope ends.

```rust
let x = 5;
let x = x + 1;

{
    let x = x * 2;
    println!("x = {x}"); // 12
}

println!("x = {x}"); // 6
```

Shadowing introduces a new binding rather than reassigning the existing one. This allows a value to go through several transformations while each binding remains immutable.

Unlike mutation, shadowing can also change the type associated with a name.

```rust
let spaces = "   ";
let spaces = spaces.len();
```

The first `spaces` is a string slice (`&str`), whereas the second is an integer of type `usize`.

| Property | Mutation | Shadowing |
| --- | --- | --- |
| Syntax | Assignment to a mutable binding | Another `let` declaration |
| Binding | Reuses the existing binding | Introduces a new binding |
| Type change | Not allowed | Allowed |
| Requires `mut` | Yes, for reassignment | No |

## References

- [The Rust Programming Language — Variables and Mutability](https://doc.rust-lang.org/book/ch03-01-variables-and-mutability.html)
- [The Rust Reference — Variables](https://doc.rust-lang.org/reference/variables.html)
- [The Rust Reference — Scopes](https://doc.rust-lang.org/reference/names/scopes.html)
- [The Rust Reference — Constant Items](https://doc.rust-lang.org/reference/items/constant-items.html)
- [Rust Standard Library — `const`](https://doc.rust-lang.org/std/keyword.const.html)

---

[Back to Rust]({{ '/topics/programming-languages/rust/' | relative_url }})
