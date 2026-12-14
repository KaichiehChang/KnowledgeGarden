---
layout: default
title: Functions
---

# Functions

## Function Declaration and Parameters

Rust defines functions using the `fn` keyword, followed by a function name, a parenthesized parameter list, and a body. Function names conventionally use `snake_case`.

Each function parameter must have an explicit type annotation.

```rust
fn print_measurement(value: i32, unit_label: char) {
    println!("value = {value}{unit_label}");
}

fn main() {
    print_measurement(6, 'm');
}
```

A parameter is a named input in a function definition; an argument is the actual value supplied by the caller. The argument must satisfy the corresponding parameter's type.

A function does not need to be defined before its call in the source file, as long as it is accessible from that call site under Rust's scope and visibility rules.

## Statements and Expressions

Rust is an expression-oriented language. Many constructs, including blocks and conditional branches, can evaluate to values.

### Statements

Statements perform actions or introduce items or bindings. A `let` declaration is a statement and cannot itself be used as a value-producing expression.

```rust
let y = 6;
```

For example, `let x = (let y = 6);` is invalid Rust. In C, an assignment expression such as `int x = (y = 6);` is valid if `y` has already been declared with an appropriate type. That example uses assignment, not a nested variable declaration. In Rust, assignment expressions evaluate to unit (`()`), not the assigned value.

### Expressions

An expression evaluates to a value. This does not necessarily involve arithmetic, changing a variable, or explicitly returning from a function. A literal, a variable access, a function call, or a block can be an expression. An expression may also produce side effects or evaluate to unit.

```rust
let result = 5 + 6;
let value = {
    let x = 3;
    x + 1
};
```

The block evaluates to 4 because its final expression, `x + 1`, has no terminating semicolon.

### Semicolons and Block Values

An expression followed by a semicolon can be used as an expression statement. Its resulting value is discarded. When a block completes normally without a final value expression, the block evaluates to unit.

```rust
let value = {
    3 + 1
};

let unit = {
    3 + 1; // The expression value is discarded.
};
```

A semicolon is not a universal rule for whether a value can be transferred. Explicit control-flow expressions such as `return` and `break` transfer control, and can carry a value independently of the block's final expression.

## Functions with Return Values

A function's return type is declared after `->`. If the return type is omitted, it defaults to unit (`()`).

A function can return the value of its final expression implicitly, or exit explicitly with `return`.

```rust
fn five() -> i32 {
    5
}

fn nonnegative_value(value: i32) -> i32 {
    if value < 0 {
        return 0;
    }

    value
}
```

In `five`, the final expression evaluates to 5. Adding a semicolon after `5` would discard that value and make the function body evaluate to unit, which does not match its declared `i32` return type.

In `nonnegative_value`, the explicit `return` exits the function immediately when the condition is true. Otherwise, the final expression supplies the result.

## References

- [The Rust Programming Language — Functions](https://doc.rust-lang.org/book/ch03-03-how-functions-work.html)
- [The Rust Reference — Statements](https://doc.rust-lang.org/reference/statements.html)
- [The Rust Reference — Expressions](https://doc.rust-lang.org/reference/expressions.html)
- [The Rust Reference — Block Expressions](https://doc.rust-lang.org/reference/expressions/block-expr.html)
- [The Rust Reference — Functions](https://doc.rust-lang.org/reference/items/functions.html)

---

[Back to Rust]({{ '/topics/programming-languages/rust/' | relative_url }})
