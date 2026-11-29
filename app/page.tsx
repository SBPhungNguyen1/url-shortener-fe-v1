import { ShortenForm } from "@/components/forms/shorten-form";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col px-5 py-8 sm:py-12">
      <header className="flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-xl bg-violet font-display text-lg font-bold text-white">
          G
        </span>
        <span className="font-display text-xl font-bold">Gọn</span>
      </header>

      <section className="flex flex-1 flex-col justify-center py-12">
        <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
          Dán link dài vào.
          <br />
          Lấy link gọn ra.
        </h1>
        <p className="mt-4 max-w-md text-lg text-ink/70">
          Miễn phí, không cần đăng ký. Tự đặt tên link và có sẵn mã QR để chia
          sẻ.
        </p>

        <div className="mt-8">
          <ShortenForm />
        </div>
      </section>
    </main>
  );
}
