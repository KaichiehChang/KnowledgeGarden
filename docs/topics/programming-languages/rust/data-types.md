---
layout: default
title: Data Types
---

# Data Types

Rust is a statically typed language: the type of every variable must be determined at compile time. The compiler can often infer a type from the initializer and the surrounding code. When inference is insufficient, an explicit type annotation is required.

```rust
let count = 10;
let distance: f64 = 3.5;
```

This article introduces scalar and compound types. These are useful categories for discussing basic Rust types, rather than an exhaustive classification of all types in Rust.

## Scalar Types

Scalar types represent individual values. Rust's four primary scalar type categories are integers, floating-point numbers, Booleans, and characters.

### Integer Types

An integer represents a whole number without a fractional component. Rust provides signed and unsigned integer types of several widths.

| Width | Signed | Unsigned |
| --- | --- | --- |
| 8 bits | `i8` | `u8` |
| 16 bits | `i16` | `u16` |
| 32 bits | `i32` | `u32` |
| 64 bits | `i64` | `u64` |
| 128 bits | `i128` | `u128` |
| Pointer-sized | `isize` | `usize` |

Signed integers use two's complement representation.
An *n*-bit signed integer represents values from −2<sup>n−1</sup> to 2<sup>n−1</sup> − 1,
while an *n*-bit unsigned integer represents values from 0 to 2<sup>n</sup> − 1.

Both signed and unsigned integers of the same width occupy the same number of bits. Unsigned types use their entire range to represent nonnegative values, giving them a larger maximum positive value.

For example, `i8` ranges from −128 to 127, whereas `u8` ranges from 0 to 255.

`isize` and `usize` have the width of a pointer on the compilation target (typically 32 or 64 bits). Collection lengths and ordinary array indices use `usize`; `isize` is useful when signed pointer-sized values are needed.

When no other type constraint determines the type of an unsuffixed integer literal, Rust defaults to `i32`.

#### Integer Literals

| Representation | Example |
| --- | --- |
| Decimal | `98_222` |
| Hexadecimal | `0xff` |
| Octal | `0o77` |
| Binary | `0b1111_0110` |
| Byte literal (`u8`) | `b'A'` |

Underscores can separate digits for readability. A suffix can specify the integer type explicitly, as in `42u8`.

#### Integer Overflow

Integer overflow occurs when the mathematical result of an operation cannot be represented by the integer type.

For example, adding 1 to the maximum `u8` value of 255 produces a mathematical result of 256, which is outside the representable range of `u8`.

Cargo's `dev` profile enables integer overflow checks by default, so an overflowing addition at runtime causes a panic. The `release` profile disables these checks by default, so ordinary overflowing addition wraps around. These defaults can be changed through compiler or Cargo profile settings.

Overflow during required compile-time constant evaluation is a compilation error. Integer division by zero and signed integer division overflow cause a panic at runtime regardless of the overflow-check setting.

The standard library provides several families of methods that allow developers to explicitly choose how to handle integer overflow, independently of the overflow-check setting.

| Method family | Behavior | Typical use case |
| --- | --- | --- |
| `wrapping_*` | Wraps the result within the representable range | Modular arithmetic |
| `checked_*` | Returns `Some(result)` on success or `None` on overflow | Detecting and handling overflow |
| `overflowing_*` | Returns the wrapped result and a Boolean overflow flag | Obtaining both the result and overflow status |
| `saturating_*` | Clamps the result to the minimum or maximum representable value on overflow | Arithmetic with fixed limits |

The following example demonstrates the behavior of each method when adding 1 to the maximum `u8` value.

```rust
let value = u8::MAX;

let wrapped = value.wrapping_add(1);                 // 0
let checked = value.checked_add(1);                  // None
let (result, overflowed) = value.overflowing_add(1); // (0, true)
let saturated = value.saturating_add(1);             // 255
```

These methods return their results without modifying the original value.

The `checked_add` method returns an `Option<u8>`. `Option<T>` is a standard library enumeration representing either the presence (`Some(T)`) or absence (`None`) of a value.

By selecting an appropriate method, developers can explicitly define the intended overflow behavior rather than relying on the build configuration.

### Floating-Point Types

Rust provides two floating-point types based on IEEE 754 binary floating-point formats:

| Type | Width | Format |
| --- | --- | --- |
| `f32` | 32 bits | Single precision |
| `f64` | 64 bits | Double precision |

`f64` is the default when an unsuffixed floating-point literal has no other type constraint.

### Numeric Operations

Rust supports basic arithmetic operations on numeric types: addition, subtraction, multiplication, division, and remainder.

```rust
let sum = 5 + 10;
let difference = 95.5 - 4.3;
let product = 4 * 30;
let quotient = 56.7 / 32.2;
let truncated = -5 / 3; // -1
let remainder = 43 % 5; // 3
```

Integer division truncates toward zero. Rust does not generally perform implicit conversions between different numeric types for arithmetic; explicit conversion may be required.

### Boolean Type

The Boolean type, `bool`, has two possible values: `true` and `false`. It occupies one byte.

```rust
let t = true;
let f: bool = false;
```

### Character Type

Rust's `char` type represents a single Unicode scalar value. Character literals are written using single quotation marks.

```rust
let letter = 'A';
let accented = '\u{00E9}';
```

A `char` has a fixed size of 4 bytes (32 bits), regardless of the scalar value it represents. Valid Unicode scalar values fall within the following ranges:

- U+0000–U+D7FF
- U+E000–U+10FFFF

The fixed size of a `char` should not be confused with UTF-8 encoding, in which a Unicode scalar value requires between 1 and 4 bytes.

A Unicode scalar value is not necessarily equivalent to a user-perceived character. For example, the displayed letter é can be represented either by a single scalar value or by the letter `e` followed by a combining accent. In the latter case, the displayed character consists of two Rust `char` values.

## Compound Types

Compound types combine multiple values. Two fundamental built-in compound types are tuples and arrays.

### Tuple Type

A tuple groups a fixed number of values, which may have different types.

```rust
let tup: (i32, f64, u8) = (500, 6.4, 1);
let (x, y, z) = tup;
```

The second declaration uses destructuring to bind individual tuple fields to separate variables. Tuple fields can also be accessed directly using a period followed by a zero-based index.

```rust
let tup = (500, 6.4, 1u8);
let first = tup.0;
let second = tup.1;
let third = tup.2;
```

The empty tuple is called the unit type. Both its type and its only value are written as `()`. A function without an explicit return type returns unit when it completes normally. A block without a final value expression also evaluates to unit if it completes normally.

### Array Type

An array contains a fixed number of elements of the same type. Its length is part of its type.

```rust
let arr = [1, 2, 3, 4, 5];
let numbers: [i32; 5] = [1, 2, 3, 4, 5];
let repeated = [3; 5];
```

`[i32; 5]` denotes an array of five `i32` values. The repeat expression `[3; 5]` initializes all five elements to 3.

Array elements are stored contiguously. An ordinary local array is typically stored on the stack, but the array type itself does not require stack allocation. Arrays may also reside in heap allocations or static storage, depending on how they are stored.

#### Accessing Array Elements

Arrays use zero-based indexing, and elements are accessed using square brackets (`[]`).

```rust
let arr = [10, 20, 30];
let first = arr[0];
let last = arr[2];
```

Safe Rust checks that an index is within the array bounds. An invalid index that the compiler can prove is out of bounds may be rejected during compilation. If an invalid index is encountered at runtime, indexing panics rather than accessing memory outside the array.

```rust
fn read_at(index: usize) -> i32 {
    let arr = [10, 20, 30];
    arr[index]
}

// read_at(3) would panic at runtime if executed.
```

Bounds checking is one of the mechanisms Rust uses to uphold memory safety. The compiler can eliminate a runtime check when it can establish that the index is valid.

## References

- [The Rust Programming Language — Data Types](https://doc.rust-lang.org/book/ch03-02-data-types.html)
- [The Cargo Book — Profiles](https://doc.rust-lang.org/cargo/reference/profiles.html)
- [Rust Standard Library — `u8` and Integer Methods](https://doc.rust-lang.org/std/primitive.u8.html)
- [The Rust Reference — Type Layout](https://doc.rust-lang.org/reference/type-layout.html)
- [The Rust Reference — Array and Index Expressions](https://doc.rust-lang.org/reference/expressions/array-expr.html)
- [The Rust Reference — Constant Evaluation](https://doc.rust-lang.org/reference/const_eval.html)
- [The Rust Reference — Operator Expressions](https://doc.rust-lang.org/reference/expressions/operator-expr.html)

---

[Back to Rust]({{ '/topics/programming-languages/rust/' | relative_url }})
