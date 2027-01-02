import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { useLogin } from "@/features/auth/api";
import { AuthCard } from "@/features/auth/auth-card";
import { authErrorMessage } from "@/features/auth/errors";
import { FormField } from "@/features/auth/form-field";
import { safeNext } from "@/features/auth/redirect";
import { type LoginInput, loginSchema } from "@/features/auth/schemas";

export function LoginPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const loginMutation = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit((input) =>
    loginMutation.mutate(input, {
      onSuccess: () => navigate(safeNext(params.get("next")), { replace: true }),
    }),
  );

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to manage your appointments."
      footer={
        <>
          No account yet?{" "}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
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
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />

        {loginMutation.isError && (
          <p role="alert" className="text-sm text-destructive">
            {authErrorMessage(loginMutation.error, "login")}
          </p>
        )}

        <Button type="submit" disabled={loginMutation.isPending}>
          {loginMutation.isPending && <Loader2 className="animate-spin" aria-hidden />}
          Sign in
        </Button>
      </form>
    </AuthCard>
  );
}
