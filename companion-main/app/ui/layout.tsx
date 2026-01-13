import Navbar from "./navbar";

export default function UILayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="p-4 flex justify-center">{children}</main>
    </div>
  );
}
