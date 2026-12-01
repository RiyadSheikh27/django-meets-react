import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { toast } from "sonner";

import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import {
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  VALIDATION_MESSAGES,
} from "@/constants/messages";
import { loginThunk } from "@/features/auth/authSlice";

function LoginForm() {
  const dispatch = useDispatch();
  const [formError, setFormError] = useState(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { username: "", password: "" },
    mode: "onTouched",
  });

  const onSubmit = async (values) => {
    setFormError(null);
    try {
      const user = await dispatch(loginThunk(values)).unwrap();
      toast.success(SUCCESS_MESSAGES.LOGIN(user.full_name));
      // এখানে আর navigate নেই: isAuthenticated সত্য হলে PublicRoute নিজেই পাঠিয়ে দেবে
    } catch (error) {
      let hasFieldError = false;
      Object.entries(error?.fieldErrors ?? {}).forEach(([field, message]) => {
        if (field in values) {
          setError(field, { type: "server", message });
          hasFieldError = true;
        }
      });
      if (!hasFieldError) {
        setFormError(error?.message ?? ERROR_MESSAGES.GENERIC);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-danger-100 bg-danger-50 p-3 text-sm text-danger-700"
        >
          {formError}
        </div>
      )}

      <Input
        label="Username"
        autoComplete="username"
        error={errors.username?.message}
        {...register("username", {
          required: VALIDATION_MESSAGES.USERNAME_REQUIRED,
        })}
      />

      <Input
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password", {
          required: VALIDATION_MESSAGES.PASSWORD_REQUIRED,
        })}
      />

      <Button type="submit" className="w-full" isLoading={isSubmitting}>
        Sign in
      </Button>
    </form>
  );
}

export default LoginForm;