"use client";

import { useAppDispatch } from "@/lib/hooks";
import { useSelector } from "react-redux";
import type { RootState } from "@/lib/store";
import { setCredentials } from "@/lib/features/auth/auth-slice";

import { useUpdateProfileMutation } from "@/lib/services/profile-api";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

export function ProfileForm() {
  const t = useTranslations("profile");
  const dispatch = useAppDispatch();

  const { user, token } = useSelector((state: RootState) => state.auth);

  const [updateProfile, { isLoading, isSuccess }] =
    useUpdateProfileMutation();

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    if (!user) return;

    const formData = new FormData(event.currentTarget);

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;

    try {
      const response = await updateProfile({
        name,
        email,
      }).unwrap();

      const currentToken = token ?? localStorage.getItem("token") ?? "";

      const updatedUser = {
        ...user,
        ...response.user,
        roles: response.user.roles?.length ? response.user.roles : user.roles,
        permissions: response.user.permissions?.length
          ? response.user.permissions
          : user.permissions,
      };

      dispatch(
        setCredentials({
          user: updatedUser,
          token: currentToken,
        })
      );
      localStorage.setItem("user", JSON.stringify(updatedUser));

      toast.success(t("updatedSuccessfully"));
    } catch (error) {
      console.error(error);
      toast.error(t("failedToUpdate"));
    }
  };

  if (!user) {
    return null;
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{t("personalInformation")}</CardTitle>

        <CardDescription>
          {t("updateNameAndEmail")}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          key={`${user.name}-${user.email}`}
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          {isSuccess && (
            <p className="text-sm text-green-500">
              {t("updatedSuccessfully")}
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">
              {t("name")}
            </Label>

            <Input
              id="name"
              name="name"
              defaultValue={user.name}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">
              {t("email")}
            </Label>

            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={user.email}
              required
            />
          </div>

          {isLoading ? (
            <Button variant="secondary" disabled>
              {t("changing")}
              <Spinner data-icon="inline-start" />
            </Button>
          ) : (
            <Button type="submit">
              {t("changeInformation")}
            </Button>
          )}
        </form>
      </CardContent>
    </Card>
  );
}