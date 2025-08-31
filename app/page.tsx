"use client"

import { FilesTable } from "@/components/home/files-table";
import { Footer } from "@/components/home/footer";
import { Navbar } from "@/components/home/navbar";
import { useWithAuth } from "@/hooks/use-with-auth";

export default function Home() {
  const { loading, authenticated } = useWithAuth({
    loginPath: "/login"
  });

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-8 text-center">Stark Automation</h1>
          <FilesTable />
        </div>
      </main>
      <Footer />
    </div>
  );
}