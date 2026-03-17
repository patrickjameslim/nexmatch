import { Link } from "@tanstack/react-router";

export function NotFound({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-xl font-bold">404</h1>
      <p>{children || "The page you are looking for does not exist."}</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="rounded-sm bg-emerald-500 px-2 py-1 text-sm font-black uppercase text-white"
        >
          Go back
        </button>
        <Link to="/" className="rounded-sm bg-emerald-500 px-2 py-1 text-sm font-black uppercase text-white">
          Start Over
        </Link>
      </div>
    </div>
  );
}
