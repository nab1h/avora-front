"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { api } from "@/lib/axios";
import axios from "axios";

import { useAppDispatch } from "@/lib/hooks";
import { useRouter } from "next/navigation";
import { setCredentials } from "@/lib/features/auth/auth-slice";



const formSchema = z.object({
  email: z.email({ message: "يرجى إدخال بريد إلكتروني صحيح." }),
  password: z.string().min(6, { message: "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل." }),
  remember: z.boolean().optional(),
});

export function LoginForm() {
  const dispatch = useAppDispatch();

  const router = useRouter();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      remember: false,
    },
  });

async function onSubmit(data: z.infer<typeof formSchema>) {

  try {
    const response = await api.post("/login", {
      email: data.email,
      password: data.password,
    });
    const { user, token } = response.data;
    dispatch(setCredentials({user,token,}));

    toast.success("تم تسجيل الدخول بنجاح");

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    console.log("Login successful:", response.data);
    router.push("/dashboard");
    } catch (error) {
    if (axios.isAxiosError(error)) {
      toast.error(
        error.response?.data?.message || "البريد الإلكتروني أو كلمة المرور غير صحيحة"
      );
    } else {
      toast.error("حدث خطأ ما");
    }
}
  toast("You submitted the following values", {
    description: (
      <pre className="mt-2 w-[320px] rounded-md bg-neutral-950 p-4">
        <code className="text-white">{JSON.stringify(data, null, 2)}</code>
      </pre>
    ),
  });
}



  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <FieldGroup className="gap-4">
        <Controller
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <Field className="gap-1.5" data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="login-email">البريد الإلكتروني</FieldLabel>
              <Input
                {...field}
                id="login-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <Field className="gap-1.5" data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="login-password">كلمة المرور</FieldLabel>
              <Input
                {...field}
                id="login-password"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="remember"
          render={({ field, fieldState }) => (
            <Field orientation="horizontal" data-invalid={fieldState.invalid}>
              <Checkbox
                id="login-remember"
                name={field.name}
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                aria-invalid={fieldState.invalid}
              />
              <FieldContent>
                <FieldLabel htmlFor="login-remember" className="font-normal">
                  تذكرني لمدة 30 يوماً
                </FieldLabel>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </FieldContent>
            </Field>
          )}
        />
      </FieldGroup>
      <Button className="w-full" type="submit">
        تسجيل الدخول
      </Button>
      <div className="flex w-full justify-end px-10">
        <div className="text-muted-foreground text-sm">
          هل نسيت كلمة المرور؟{" "}
          <Link prefetch={false} className="text-foreground" href="forgot-password">
            إعادة تعيين كلمة المرور
          </Link>
        </div>
      </div>
    </form>
  );
}
