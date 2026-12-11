/**
Create a TransformStream that applies an async function to each chunk.

@param function_ - The function to apply to each chunk.
@returns A TransformStream that maps each chunk.

@example
```
import {mapStream} from 'web-stream-transform';

const doubled = ReadableStream.from([1, 2, 3]).pipeThrough(mapStream(x => x * 2));
```
*/
// biome-ignore lint/style/useUnifiedTypeSignatures: Infer mixed callback return types while retaining explicit resolved output arguments.
export function mapStream<I, O>(
  function_: (chunk: I) => O
): TransformStream<I, Awaited<O>>;
export function mapStream<I, O>(
  function_: (chunk: I) => O | PromiseLike<O>
): TransformStream<I, Awaited<O>>;

/**
Create a TransformStream that filters chunks based on a predicate function.

@param function_ - The predicate function. Chunks with a falsy awaited result are dropped.
@returns A TransformStream that filters chunks.

@example
```
import {filterStream} from 'web-stream-transform';

const evens = ReadableStream.from([1, 2, 3, 4]).pipeThrough(filterStream(x => x % 2 === 0));
```
*/
export function filterStream<T, S extends T>(
  function_: (chunk: T) => chunk is S
): TransformStream<T, S>;
export function filterStream<T>(
  function_: (chunk: T) => unknown
): TransformStream<T, T>;

/**
Create a TransformStream that passes only the first `count` chunks.

@param count - The number of chunks to pass through.
@returns A TransformStream that limits chunks.

@example
```
import {takeStream} from 'web-stream-transform';

const first2 = ReadableStream.from([1, 2, 3, 4]).pipeThrough(takeStream(2));
```
*/
export function takeStream<T>(count: number): TransformStream<T, T>;

/**
Create a TransformStream that collects chunks into arrays of a given size.

@param size - Number of chunks per emitted array; a trailing partial batch is flushed on close.
@returns A TransformStream that batches chunks.

@example
```
import {batchStream} from 'web-stream-transform';

const batched = ReadableStream.from([1, 2, 3, 4, 5]).pipeThrough(batchStream(2));
// Yields: [1, 2], [3, 4], [5]
```
*/
export function batchStream<T>(size: number): TransformStream<T, T[]>;

/**
Create a TransformStream that calls a function for side effects but passes chunks through unchanged.
The callback result is awaited and discarded.
A thrown error or rejected callback result errors the stream before forwarding the chunk.

@param function_ - The function to call for each chunk.
@returns A TransformStream that taps into the stream.

@example
```
import {tapStream} from 'web-stream-transform';

const logged = ReadableStream.from([1, 2, 3]).pipeThrough(tapStream(x => console.log(x)));
```
*/
export function tapStream<T>(
  function_: (chunk: T) => unknown
): TransformStream<T, T>;
