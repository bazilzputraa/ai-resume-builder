export default function PublicHome(){
  return (
    <div className="min-h-[60vh] flex items-center justify-center text-zinc-900 dark:text-zinc-100">
      <div className="max-w-2xl px-6 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">AI Resume Builder</h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          Login/daftar untuk mulai membangun resume kamu dengan template modern.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <a
            href="/login"
            className="inline-flex items-center justify-center rounded-xl bg-zinc-900 px-5 py-3 text-white dark:bg-zinc-100 dark:text-black"
          >
            Login
          </a>
          <a
            href="/register"
            className="inline-flex items-center justify-center rounded-xl border border-zinc-200 px-5 py-3 text-zinc-900 dark:border-zinc-800 dark:text-zinc-100"
          >
            Register
          </a>
        </div>
      </div>
    </div>
  );
}

