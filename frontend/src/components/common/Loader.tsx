import { LoaderCircle } from "lucide-react";

export default function Loader() {
  return (
    <div className="flex justify-center items-center py-16">
      <LoaderCircle
        size={40}
        className="animate-spin text-primary"
      />
    </div>
  );
}