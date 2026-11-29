import { ShortenForm } from "@/components/forms/shorten-form";

export default function Home() {
  return (
    <main className="mx-auto flex">
      <section className="grid md:grid-cols-2 justify-center pt-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-6xl">
            Dán link dài vào.
            <br />
            Lấy link gọn ra.
          </h1>
          <p className="mt-4 max-w-md text-lg text-ink/70">
            Miễn phí, không cần đăng ký. Tự đặt tên link và có sẵn mã QR để chia
            sẻ.
          </p>
        </div>

        <div>
          <ShortenForm />
        </div>
      </section>
    </main>
  );
}
