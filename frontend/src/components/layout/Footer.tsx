import { Ticket } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-card border-t border-gray-800
      py-8 px-6 mt-auto">

      <div className="max-w-7xl mx-auto text-center">

        <div className="flex justify-center items-center
          gap-2 text-primary text-xl font-bold">
          <Ticket />
          CineBook
        </div>

        <p className="text-secondary mt-3">
          Your cinema. Your seats. Your experience.
        </p>

        <p className="text-gray-500 text-sm mt-5">
          © {new Date().getFullYear()} CineBook.
          All rights reserved.
        </p>

      </div>
    </footer>
  );
}