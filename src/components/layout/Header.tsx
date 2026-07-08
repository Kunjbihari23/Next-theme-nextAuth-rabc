/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuthStore } from "@/store/useAuthStore";

import { SidebarTrigger } from "@/components/ui/sidebar";

import { useLogoutUser } from "@/service/auth/auth.hook";
import {
  AdminLoginPath,
  REFRESH_TOKEN_KEY,
  USER_EMAIL_KEY,
} from "@/utils/constants";
import {
  getAuthToken,
  getSecureCookie,
  removeAllAuthCookies,
} from "@/utils/secure-cookie";
import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "../common/ThemeToggle";

const Header = () => {
  const [openLogout, setOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const user = useAuthStore((state) => state.user);
  const router = useRouter();

  // Fetch user email from secure cookie
  useEffect(() => {
    const fetchUserEmail = async () => {
      const email = await getSecureCookie(USER_EMAIL_KEY);
      setUserEmail(email);
    };
    fetchUserEmail();
  }, []);

  const handleLogoutModal = () => {
    setOpen(true);
  };

  const profileImage = user?.profile_image || null;

  const initials = user?.name
    ? user.name
        .split(" ")
        .filter(Boolean)
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : (user?.email?.charAt(0).toUpperCase() ?? "A");

  return (
    <>
      <header className="sticky top-0 z-50 flex w-full shrink-0 items-center justify-between gap-2 border-b border-border bg-card/50 px-3 py-3 shadow-sm backdrop-blur sm:gap-3 sm:px-4 sm:py-4">
        <SidebarTrigger />
        <div className="flex items-center justify-center gap-4 ml-auto">
          <ThemeToggle className="hover:bg-muted/80" />
          <div className="w-fit rounded-full">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                {profileImage && profileImage !== "" ? (
                  <Image
                    src={profileImage || ""}
                    alt={initials}
                    width={40}
                    height={40}
                    className="w-10! h-10! cursor-pointer rounded-full object-contain border border-primary/20 shadow-xl"
                  />
                ) : (
                  <div className="w-10! h-10! cursor-pointer bg-primary rounded-full text-primary-foreground! border border-primary/20 shadow-xl flex items-center justify-center text-xl font-bold">
                    {initials}
                  </div>
                )}
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56 ml-2">
                <div className="px-2 py-1.5">
                  <p>{user?.name}</p>
                  <p>{userEmail || ""}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/settings")}>
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="w-full justify-start hover:bg-red-600! text-red-600! hover:text-white!  dark:text-red-400! dark:hover:text-white! dark:!hover:bg-red-900/20"
                  onClick={() => handleLogoutModal()}
                >
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <LogoutDialog open={openLogout} setOpen={setOpen} />
    </>
  );
};

export default Header;

export function LogoutDialog({ open, setOpen }: any) {
  const [loading, setLoading] = useState(false);
  const logout = useAuthStore((state: any) => state.logout);
  const refreshToken = getAuthToken(REFRESH_TOKEN_KEY);
  const queryClient = useQueryClient();

  const redirectPath = AdminLoginPath;

  const { mutateAsync: LogoutUser, isPending: pendingLogout } = useLogoutUser();

  const handleLogout = async () => {
    try {
      setLoading(true);
      await LogoutUser({
        id: undefined,
        data: { refresh: refreshToken },
      });
      await removeAllAuthCookies();

      window.location.replace(redirectPath);
      logout();
      queryClient.clear();
    } catch (err) {
      console.error("Logout failed:", err);

      await removeAllAuthCookies();
      window.location.replace(redirectPath);
      logout();
      queryClient.clear();
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Sign out</DialogTitle>
          <DialogDescription>
            Are you sure you want to sign out of your account?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex justify-end gap-2">
          <Button
            variant="outline"
            disabled={loading || pendingLogout}
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button
            loading={loading || pendingLogout}
            loadingText="Signing out..."
            variant={"destructive"}
            onClick={handleLogout}
          >
            Sign out
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
