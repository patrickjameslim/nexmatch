import {
  ErrorComponent,
  Link,
  rootRouteId,
  useMatch,
  useRouter,
} from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";

export function DefaultCatchBoundary({ error }: ErrorComponentProps) {
  const router = useRouter();
  const isRoot = useMatch({
    strict: false,
    select: (state) => state.id === rootRouteId,
  });

  console.error("DefaultCatchBoundary Error:", error);

  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <button
        type="button"
        onClick={() => router.invalidate()}
        className="rounded-sm bg-gray-600 px-2 py-1 font-extrabold uppercase text-white dark:bg-gray-700"
      >
        Try Again
      </button>
      {isRoot ? (
        <Link to="/">Home</Link>
      ) : (
        <button type="button" onClick={(e) => {
          e.preventDefault();
          window.history.back();
        }}>
          Go Back
        </button>
      )}
    </div>
  );
}
