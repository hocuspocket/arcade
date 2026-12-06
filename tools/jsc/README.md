# jsc, the cartridge compiler

jsc turns a cartridge's `games/<id>/game.js` and its generated assets into C for the console: the game as one `.c` file, its assets as structs and data, and the `cart_t` the shell launches. JavaScript stays the source. The C is generated and never edited.

```
npm run jsc -- tax-patrol          write firmware/cartridges/tax-patrol/
npm run jsc -- tax-patrol --out D  write somewhere else
npm run jsc -- --all               write every cartridge that has a config in carts/
npm run jsc -- --check-all         compile every cartridge in carts/ (npm test); C behind its game.js is a warning,
                                   since the games are web first; add --strict to fail on it
node tools/jsc/test/run.js         the compiler's own tests (npm test)
```

After changing a cartridge: run `npm run jsc -- <id>`, then its host replay (`npm run host-replay-tax-patrol`, and `-- check=1` for the build that stops on an int32 overflow), then `./build.sh <board> build` in `firmware/`. When you go back to the console, regenerate and commit the C. Until then `npm test` warns that it is behind, and a compile error in jsc still fails it.

## Files

| file | what it does |
|---|---|
| `cli.js` | reads `carts/<id>.json`, runs the asset walker and the compiler, writes or checks the files |
| `assets.js` | loads the generated asset scripts in a vm, as the emulator does, and writes them as C structs and `const` data |
| `compile.js` | the game: skeleton, scopes and lifting, the type fixpoint, C emission |
| `types.js` | the type lattice both of them use |
| `api.js` | the console API binding table: each shim call and its C |
| `host/replay_main.c` | the generic replay harness, built per cartridge with `-DCART=... -DCART_H=... -DSTATS=...` |
| `test/` | the fixture cartridge and the tests |
| `firmware/console/jsc_rt.[ch]` | the runtime generated code links against: integer rules, `jsc_fmt`, the save blob |

## A cartridge's settings (`carts/<id>.json`)

| key | meaning |
|---|---|
| `source` | the `game.js` |
| `assets`, `assetGlobals` | the asset scripts in load order, and each global they define with the `.c` file it goes into |
| `prefix` | C prefix for struct names (`tp`: `struct tp_spr`, `struct tpg_S`) |
| `out`, `game`, `header`, `symbol` | where the files go, and the `cart_t`'s name |
| `manual` | the module const holding the HOW TO PLAY lines |
| `capacity` | for an array that grows by `push` where jsc cannot count how far: its capacity. Without one it gets 16, and every push past it stops the cartridge with the array's name, in every build |
| `defaultCapacity` | that 16, for the whole cartridge |
| `objectRing` | how many objects one `return { ... }` keeps alive before reusing the oldest; 16 by default |
| `arrayRing` | how many arrays one `xs.push([a, b, c])` keeps alive before reusing the oldest; 64 by default |
| `screenSurface` | a 320 x 240 `gfx.surface` laid whole at 0, 0 is the framebuffer itself, which saves a 77 KB copy a frame. The host replay is what proves this is safe for a given game. With it on, never write into that surface after its `gfx.layer` in a frame: the browser has already copied it, so the write is lost there, but in C it lands on the screen (Tax Patrol's first wind sock, drawn into its frame inside `hud()`, failed the host replay on pixels this way). Draw HUD and screens with `gfx` calls. |
| `verify` | the command that holds this cartridge's C to its browser golden, run by `npm run firmware` |
| `bigArray` | typed arrays of this many bytes or more go to big memory (PSRAM); 4096 by default |
| `stats` | `false` leaves the game's `stats()` out of the C, for a game whose stats are a report of changing shape rather than an object literal of numbers |
| `dicts` | asset objects read with a key known only at run time, by place: `"FINAL_DEMAND_ASSETS.anims"`, or `"FINAL_DEMAND_ASSETS.fighters[].moves"` for the `moves` of every fighter. See Dictionaries below |

## How JavaScript becomes C

- **One instance.** Module consts and `create`'s locals become file-scope statics, `create`'s body becomes `init()` (rerun at every launch), and module code runs once in `jsc_module_init()`. A function nested in another is lifted beside it, and the locals it captures become statics named `<owner>__<name>`.
- **Types.** Every binding, struct field, parameter and return gets one type, found by a fixpoint over the whole program. A value seen as two types stops the compile and names both. Numbers and booleans are `int32_t`. Object literals become structs, one per shape, and any object with `w, h, ax, ay, data` is the one sprite struct, laid out like `con_sprite_t`. Typed arrays keep their element type. A plain array of numbers is an `int32_t` array. An array that grows by `push` becomes a C array of fixed capacity plus a `_len`.
- **Numbers.** A product is computed in `int64_t`, which holds it exactly. The result is narrowed where JavaScript would truncate: at `| & ^ << >> >>>`, typed-array stores and int32 storage. A store JavaScript would have kept as a double goes through `JSC_N(v, line)`, and a build with `-DJSC_CHECK` stops at that `game.js` line if the value does not fit. Shifts mask their count with 31, and generated code builds with `-fwrapv`.
- **Order.** C leaves argument order open. When two parts of one expression have effects (`rng.range`, `input.take`, a call that writes state), all but the last go into temporaries in the JavaScript's order. Inside a branch of `?:`, `&&` or `||` that is an error, because hoisting would run code JavaScript skips.
- **Strings** are literals, assets, `con.arg`, and `+` chains. A chain becomes one `jsc_fmt` call into a ring of sixteen buffers. That string is good for the statement it is in, so keeping it in a static or a field is refused. `===` on strings is `jsc_streq`, and a string is truthy when non-empty.
- **Set-up runs at compile time.** `snapshot.js` boots the cartridge in node with the real shim and takes the value of every constant that is plain data, is never written afterwards, and does not depend on the console (input, generator, save, dev arguments). Each becomes constant C data. So set-up code may use any JavaScript (helper functions, `concat`, inline functions, `new Array(n).fill(...)`); only per-tick code has to be in the subset.
- **Objects and arrays keep JavaScript's identity.** An array filled with existing objects holds references; one filled with new objects owns them, and a local that pushed a new object follows it into the array. A new object a function returns comes from a ring of instances for that `return` (`objectRing`), so results kept in fields stay distinct. So does a new object written inside another object literal (`{ ai: { plan: [] } }`), and a new array of numbers pushed into an array of arrays (`plan.push([x, y, t])`, `arrayRing`): each place in the code has its own ring, filled just before the statement, so the literal is made only of plain values. Typed arrays and arrays made inside a function have one buffer per place in the code. A string kept in a static or a field is copied into its own buffer, as a JavaScript string is a value.
- **Constants fold.** Asset numbers, module consts and arithmetic on them become literals, so `IX.land.crimson + 1` is `70` in the C and `A.jet.chase.length` is `48`.
- **Assets are read only.** Pointers to asset records are `const` in the C, and a constant the game writes into after set-up, even through a part of it (`T[i][j] = v`, `O.data[x] = v`) or a function that writes its parameter, is left out of the snapshot. A record field that holds a record in some assets and is null or missing in others (a fighter's `finisher`) is a pointer, NULL where it is missing, so `if (f.finisher)` tests it as JavaScript does; a field every record fills is held in place.
- **Dictionaries.** An asset object named in `dicts` becomes its values as one C array, its keys beside it (`name_keys`) and its count (`name_len`). Records of several shapes in one dictionary become one struct with every field any of them has, as in an array. `X.key` or `X["key"]` on an asset path is the element itself, folded at compile time. Any other read is a look-up by `strcmp` through `jsc_dict_get`, `jsc_dict_ptr` or `jsc_dict_int`. A key the dictionary lacks gives NULL (0 for a number) where JavaScript gives undefined. A dictionary is read only where it sits, as a field: it cannot be passed or kept in a local, though the element it gives can. A dictionary of numbers gives 0 for a missing key, so write `X[k] || 0`, which is what JavaScript needs anyway.
- **Dropped:** `api.setStatus`, `snd.tick` (the shell ticks the sound), `gfx.present`, `manual()`, `pure`, and the hooks `key`, `__bot`, `setMuted`, `gesture`, `destroy`. Every hand port documents these same drops in `docs/PORTS.md`.

## The subset

Accepted: `const`/`let`, `if`, `for`, `while`, `do`, `break`, `continue`, `return`, the integer operators, `?:`, `&&`, `||`, `!`, named function declarations (nested ones too), object literals as structs, arrays (constant, or growable by `push` at module or create level), typed arrays with `.set`, `.subarray` (as `.set`'s source), `.fill` and `.length`, strings as above, `null`, `undefined` (as 0 or NULL), `throw new Error(...)` (as `jsc_abort`), the `typeof X !== "undefined"` guards around a cartridge, and every call in `api.js`.

Refused, each with the line and what to write instead: `/`, float literals, function expressions and arrows, `switch`, `try`, `for..in`/`of`, labels, template strings, destructuring, `this`, `new` for anything but a named typed array, `Math`, `Date` and anything else outside the console API. `test/run.js` holds the list.

Cartridges it compiles today: Tax Patrol, Mileage Allowance and Ledger-on-Sea. Not yet in it, for Paper Storm and Final Demand: `switch`; `forEach`, `some` and `filter` with an inline function; arrays that `splice`. Dictionaries (2026-12-03) and records of several shapes in one array are in.

## Adding a console call

Add it to `api.js`: argument kinds, the C it becomes, whether it has an effect (`pure`), and which arguments are screen coordinates. If the C console has no such function, write it in `firmware/console/console.c` as a translation of the shim's, then check it with `node tools/golden/shim-check.js` and `npm run host-check`.
