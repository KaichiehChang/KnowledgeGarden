---
layout: default
title: Comments
---

# Comments

Comments provide explanations for readers without changing the program's executable behavior.

## Line Comments

A line comment begins with `//` and extends to the end of the line.

```rust
// Calculate the total number of seconds.
let seconds = 60 * 60;
```

Multiple consecutive line comments can be used for longer explanations.

```rust
// Convert hours to seconds before performing the
// comparison so that both values use the same unit.
let timeout_seconds = 3 * 60 * 60;
```

## Block Comments

A block comment starts with `/*` and ends with `*/`. It can span multiple lines. Rust also supports nested block comments.

```rust
/*
 * The following value represents a timeout in seconds.
 * Keep the unit consistent with the caller.
 */
let timeout_seconds = 30;
```

Line comments are commonly preferred for ordinary explanatory comments. The Rust Style Guide recommends placing comments on their own lines when practical. Comments should explain the intent or reasoning behind code when that information is not already obvious from the code itself.

## References

- [The Rust Programming Language — Comments](https://doc.rust-lang.org/book/ch03-04-comments.html)
- [The Rust Reference — Comments](https://doc.rust-lang.org/reference/comments.html)
- [The Rust Style Guide](https://doc.rust-lang.org/style-guide/)

---

[Back to Rust]({{ '/topics/programming-languages/rust/' | relative_url }})
