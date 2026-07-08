const AuthLayoutLogin = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen relative isolate overflow-hidden bg-background text-foreground">
      {/* subtle, responsive backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-28 -right-24 h-80 w-80 rounded-full bg-secondary/25 blur-3xl" />
        <div className="absolute inset-0 bg-linear-to-b from-background via-background to-background/80" />
      </div>

      <div className="relative min-h-screen flex items-center justify-center px-4 py-6">
        <div className="w-full max-w-[440px]">{children}</div>
      </div>
    </div>
  );
};

export default AuthLayoutLogin;
