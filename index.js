/**
Create a TransformStream that applies an async function to each chunk.

@param {(...arguments_: unknown[]) => unknown} function_ - The function to apply to each chunk.
@returns {TransformStream} A TransformStream that maps each chunk.
*/
export function mapStream(function_) {
  return new TransformStream({
    async transform(chunk, controller) {
      controller.enqueue(await function_(chunk));
    },
  });
}

/**
Create a TransformStream that filters chunks based on a predicate function.

@param {(...arguments_: unknown[]) => unknown} function_ - The predicate function. Chunks with a falsy awaited result are dropped.
@returns {TransformStream} A TransformStream that filters chunks.
*/
export function filterStream(function_) {
  return new TransformStream({
    async transform(chunk, controller) {
      if (await function_(chunk)) {
        controller.enqueue(chunk);
      }
    },
  });
}

/**
Create a TransformStream that passes only the first `count` chunks.

@param {number} count - The number of chunks to pass through.
@returns {TransformStream} A TransformStream that limits chunks.
*/
export function takeStream(count) {
  if (!Number.isInteger(count) || count < 0) {
    throw new TypeError("Expected count to be a non-negative integer");
  }

  if (count > Number.MAX_SAFE_INTEGER) {
    throw new RangeError("Expected count to be a safe integer");
  }

  let taken = 0;
  return new TransformStream({
    start(controller) {
      if (count === 0) {
        controller.terminate();
      }
    },
    transform(chunk, controller) {
      if (taken < count) {
        taken += 1;
        controller.enqueue(chunk);
      }

      if (taken >= count) {
        controller.terminate();
      }
    },
  });
}

const maximumArrayLength = 2 ** 32 - 1;

/**
Create a TransformStream that collects chunks into arrays of a given size.

@param {number} size - Number of chunks per emitted array; a trailing partial batch is flushed on close.
@returns {TransformStream} A TransformStream that batches chunks.
*/
export function batchStream(size) {
  if (!Number.isInteger(size) || size <= 0) {
    throw new TypeError("Expected size to be a positive integer");
  }

  if (size > maximumArrayLength) {
    throw new RangeError(`Expected size to be at most ${maximumArrayLength}`);
  }

  let buffer = [];
  return new TransformStream({
    flush(controller) {
      if (buffer.length > 0) {
        controller.enqueue(buffer);
      }
    },
    transform(chunk, controller) {
      buffer.push(chunk);
      if (buffer.length >= size) {
        controller.enqueue(buffer);
        buffer = [];
      }
    },
  });
}

/**
Create a TransformStream that calls a function for side effects but passes chunks through unchanged.

@param {(...arguments_: unknown[]) => unknown} function_ - The function to call for each chunk.
@returns {TransformStream} A TransformStream that taps into the stream.
*/
export function tapStream(function_) {
  return new TransformStream({
    async transform(chunk, controller) {
      await function_(chunk);
      controller.enqueue(chunk);
    },
  });
}
