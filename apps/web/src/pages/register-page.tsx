import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useRegister } from "@/features/auth/api";
import { AuthCard } from "@/features/auth/auth-card";
import { authErrorMessage } from "@/features/auth/errors";
import { FormField } from "@/features/auth/form-field";
import { type RegisterInput, registerSchema } from "@/features/auth/schemas";

export function RegisterPage() {
  const navigate = useNavigate();
  const registerMutation = useRegister();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const onSubmit = handleSubmit((input) =>
    registerMutation.mutate(input, {
      onSuccess: (user) => {
        toast.success(`Welcome, ${user.name}!`);
        navigate("/doctors", { replace: true });
      },
    }),
  );

  return (
    <AuthCard
      title="Create your account"
      description="Book and manage your appointments online."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <FormField
          id="name"
          label="Full name"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
        <FormField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />

        {registerMutation.isError && (
          <p role="alert" className="text-sm text-destructive">
            {authErrorMessage(registerMutation.error, "register")}
          </p>
        )}

        <Button type="submit" disabled={registerMutation.isPending}>
          {registerMutation.isPending && <Loader2 className="animate-spin" aria-hidden />}
          Create account
        </Button>
      </form>
    </AuthCard>
  );
}
