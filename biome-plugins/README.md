# Biome plugins (GritQL)

Functional-style rules that Biome has no built-in rule for. They run on `src/**` except tests
(see `overrides` in `biome.json`):

| Plugin                           | Flags                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------ |
| `no-let.grit`                    | any `let` declaration: bindings are immutable, derive a new value instead            |
| `no-mutating-array-methods.grit` | `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`, `copyWithin` |

The few places that are imperative on purpose (the "imperative shell": `lib/cell`, timers,
framework edges) are suppressed in place, always with a reason:

```ts
// biome-ignore lint/plugin: the cell is the imperative shell: it holds the current immutable value
let value = initial;
```

State that must survive between calls outside React goes in a `createCell` (`@Libs/cell`)
instead of a new `let`.
