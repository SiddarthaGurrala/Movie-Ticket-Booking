import { useState } from "react";
import { Ticket, Eye, EyeOff } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import { loginSchema } from "../schemas/loginSchema";
import type { LoginFormData } from "../schemas/loginSchema";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/getErrorMessage";

import Input from "../components/common/Input";
import Button from "../components/common/Button";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const user = await login(data);
      toast.success("Login successful!");
      const state = location.state as { from?: string } | null;
      const destination = state?.from;
      navigate(
        destination?.startsWith("/") && !destination.startsWith("//")
          ? destination
          : user.role === "ADMIN" ? "/admin/dashboard" : "/",
        { replace: true },
      );
    } catch (loginError) {
      toast.error(getErrorMessage(loginError, "Login failed. Check your credentials."));
    }
  };

  return (
    <main className="min-h-[80vh] flex items-center
      justify-center px-5 py-12">

      <div className="w-full max-w-md bg-card
        border border-gray-800 rounded-2xl p-8">

        <div className="text-center mb-8">

          <Ticket
            size={45}
            className="text-primary mx-auto mb-4"
          />

          <h1 className="text-3xl font-bold">
            Welcome Back
          </h1>

          <p className="text-secondary mt-2">
            Sign in to your CineBook account
          </p>

        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
        >

          <Input
            label="Email Address"
            type="email"
            placeholder="Enter your email"
            {...register("email")}
            error={errors.email?.message}
          />

          <div className="relative">

            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              {...register("password")}
              error={errors.password?.message}
              className="pr-12"
            />

            <button
              type="button"
              aria-label="Toggle password visibility"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-11 text-secondary"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>

          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </Button>

        </form>

        <p className="text-center text-secondary mt-6">
          Don't have an account?{" "}
          <Link to="/register" className="text-primary font-bold">
            Register
          </Link>
        </p>

      </div>
    </main>
  );
}