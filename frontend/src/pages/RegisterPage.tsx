import { Ticket } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import { registerSchema } from "../schemas/registerSchema";
import type { RegisterFormData } from "../schemas/registerSchema";
import { authService } from "../services/authService";

import Input from "../components/common/Input";
import Button from "../components/common/Button";
import { getErrorMessage } from "../utils/getErrorMessage";

export default function RegisterPage() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await authService.register({
        name: data.name,
        email: data.email,
        password: data.password,
      });

      toast.success("Registration successful!");
      navigate("/login");
    } catch (registrationError) {
      toast.error(getErrorMessage(registrationError, "Registration failed. Please try again."));
    }
  };

  return (
    <main className="min-h-[85vh] flex items-center
      justify-center px-5 py-12">

      <div className="w-full max-w-md bg-card
        border border-gray-800 rounded-2xl p-8">

        <div className="text-center mb-8">

          <Ticket
            size={45}
            className="text-primary mx-auto mb-4"
          />

          <h1 className="text-3xl font-bold">
            Create Account
          </h1>

          <p className="text-secondary mt-2">
            Start your cinema experience
          </p>

        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >

          <Input
            label="Full Name"
            placeholder="Enter your name"
            {...register("name")}
            error={errors.name?.message}
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="Enter your email"
            {...register("email")}
            error={errors.email?.message}
          />

          <Input
            label="Password"
            type="password"
            placeholder="Create password"
            {...register("password")}
            error={errors.password?.message}
          />

          <Input
            label="Confirm Password"
            type="password"
            placeholder="Confirm password"
            {...register("confirmPassword")}
            error={errors.confirmPassword?.message}
          />

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-3"
          >
            {isSubmitting ? "Creating account..." : "Create Account"}
          </Button>

        </form>

        <p className="text-center text-secondary mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-primary font-bold">
            Sign In
          </Link>
        </p>

      </div>
    </main>
  );
}