---
layout: default
title: Control Flow
---

# Control Flow

Control flow determines which parts of a program execute and how often they execute. This article introduces conditional expressions and loops in Rust.

## If Expressions

An `if` expression evaluates a Boolean condition and executes the corresponding branch.

```rust
let number = 3;

if number < 5 {
    println!("condition is true");
} else {
    println!("condition is false");
}
```

The `else` branch is optional when no alternative action is required. Rust requires an expression of type `bool` as the condition; unlike C and C++, an integer is not implicitly interpreted as a Boolean. Use an explicit comparison such as `number != 0` when needed.

### Multiple Conditions

Use `else if` to test additional conditions.

```rust
let number = 6;

if number % 4 == 0 {
    println!("number is divisible by 4");
} else if number % 3 == 0 {
    println!("number is divisible by 3");
} else if number % 2 == 0 {
    println!("number is divisible by 2");
} else {
    println!("number is not divisible by 4, 3, or 2");
}
```

Conditions are evaluated from top to bottom. Only the first matching branch executes; later branches are skipped. If no condition is true, the final `else` branch executes when present.

### Using `if` as an Expression

In Rust, `if` is an expression that evaluates to a value, so it can be used as the initializer of a variable.

```rust
let condition = true;
let number = if condition { 1 } else { 2 };
```

The value of the executed branch becomes the result of the `if` expression. All branches must produce values compatible with a single resulting type.

An `if` expression without an `else` branch expects its branch blocks to evaluate to the unit type `()`, because the expression evaluates to `()` when none of its conditions are satisfied.

```rust
// Invalid: the branch evaluates to an integer.
let condition = true;
if condition {
    5
}
```

```rust
// Valid: the branch evaluates to ().
let condition = true;
if condition {
    5;
}
```

The semicolon turns the expression into an expression statement, discarding its value. When a block completes normally without a tail expression, it evaluates to the unit value `()`.

This type requirement applies even when the result of the `if` expression is not assigned to a variable.

## Loops

Rust provides three main loop constructs: `loop`, `while`, and `for`.

### Loop

`loop` repeats its body until control is explicitly transferred out of it, for example by `break` or `return`.

```rust
let mut counter = 0;

let result = loop {
    counter += 1;

    if counter == 10 {
        break counter * 2;
    }
};
```

A `loop` expression can produce a value when it is exited by `break` with an operand. In this example, `break counter * 2;` evaluates the operand, exits the loop, and supplies 20 as the loop expression's result.

#### Why Does `break` Work with a Semicolon?

A normal final expression such as `counter * 2` produces a block's value when it has no trailing semicolon. In contrast, `break counter * 2;` is an explicit control-flow expression. The operand supplies the enclosing loop's result before control leaves the current block. The trailing semicolon does not discard the value transferred by `break`.

Similarly, `return value;` supplies the enclosing function's return value. Neither `break` nor `return` completes normally at the point where it is executed; their expression type is the never type (`!`).

An unlabeled `break` exits the innermost loop, while `return` exits the current function. A bare `break` exits a `loop` with the unit value `()`.

### Nested Loops and Loop Labels

By default, `break` and `continue` apply to the innermost enclosing loop. A loop label, written with a leading apostrophe, allows either operation to target a specific enclosing loop.

```rust
let mut count = 0;

'counting_up: loop {
    println!("count = {count}");
    let mut remaining = 10;

    loop {
        println!("remaining = {remaining}");

        if remaining == 9 {
            break;
        }

        if count == 2 {
            break 'counting_up;
        }

        remaining -= 1;
    }

    count += 1;
}

println!("End count = {count}"); // 2
```

The unlabeled `break` exits only the inner loop. The labeled `break 'counting_up` exits the outer loop directly. A labeled `continue 'counting_up` would skip to the next iteration of the outer loop.

### While Loop

A `while` loop evaluates its condition before each iteration and executes its body only while the condition remains true.

```rust
let mut number = 5;

while number != 0 {
    println!("number = {number}");
    number -= 1;
}
```

### For Loop

A `for` loop iterates over values from an iterable object, such as an array or a range. It avoids the need to manually maintain an index or write a collection-bound condition.

```rust
let a = [10, 20, 30, 40, 50];

for element in a {
    println!("the value is: {element}");
}
```

This form avoids indexing mistakes when the goal is to visit each element. Rust's [ownership and borrowing rules]({{ '/topics/programming-languages/rust/ownership-and-borrowing.html' | relative_url }}) determine whether iteration moves, copies, or borrows values.

Ranges can also generate a sequence of values without explicitly updating a counter.

```rust
for number in 1..4 {
    println!("{number}!");
}
```

`1..4` is a half-open range, `[1, 4)`, which yields 1, 2, and 3. Rust also supports inclusive ranges, such as `1..=4`, which include the ending value.

## Choosing a Loop

| Construct | Typical use | Result |
| --- | --- | --- |
| `loop` | Repeat until an explicit exit | Can return a value through `break` |
| `while` | Repeat while a Boolean condition is true | Unit (`()`) on normal completion |
| `for` | Traverse an iterable object or range | Unit (`()`) on normal completion |

## References

- [The Rust Programming Language — Control Flow](https://doc.rust-lang.org/book/ch03-05-control-flow.html)
- [The Rust Reference — If Expressions](https://doc.rust-lang.org/reference/expressions/if-expr.html)
- [The Rust Reference — Loop Expressions](https://doc.rust-lang.org/reference/expressions/loop-expr.html)
- [The Rust Reference — Return Expressions](https://doc.rust-lang.org/reference/expressions/return-expr.html)
- [The Rust Reference — Range Expressions](https://doc.rust-lang.org/reference/expressions/range-expr.html)

---

[Back to Rust]({{ '/topics/programming-languages/rust/' | relative_url }})
