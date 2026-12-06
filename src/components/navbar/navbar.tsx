import { Button } from "@/components/ui/button.tsx";
import { Logo } from "@/components/navbar/logo.tsx";
import { NavMenu } from "@/components/navbar/nav-menu.tsx";
import { NavigationSheet } from "@/components/navbar/navigation-sheet.tsx";
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "@/AuthContext.tsx"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx"
import { User } from "lucide-react"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient.ts"

const Navbar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const { session } = useAuth();

  const [fullName, setFullName] = useState<string | null>(null);

  const excludePaths = ["/login/", "/sign-up", "/auth/callback", "/onboarding"];

  useEffect(() => {
    if (session) {
      const fetchFullName = async () => {
        const { data } = await supabase.from('profiles').select('first_name, last_name').eq('id', session.user.id).single();
        if (data) {
          setFullName(`${data.first_name} ${data.last_name}`);
        }
      };
      fetchFullName().catch(console.error);
    }
  }, [session]);

  if (excludePaths.includes(pathname) || excludePaths.includes(pathname + "/")) {
    return null
  }

  function handleLogout() {
    supabase.auth.signOut().then(() => {
      navigate("/");
    }).catch((error) => {
      console.error("Error signing out:", error.message);
    });
  }

  return (
    <nav className="h-16 border-b bg-background">
      <div className="mx-auto flex h-full max-w-(--breakpoint-xl) items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        {/* Desktop Menu */}
        <NavMenu className="hidden md:block" />

        <div className="flex items-center gap-3">
          {session ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="outline"><User /> {fullName}</Button>}
              />
              <DropdownMenuContent align="end">
                <DropdownMenuItem render={<Link to="/profile">My Account</Link>} />
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className={"flex gap-2"}>
              <Button
                className="hidden sm:inline-flex"
                variant="outline"
                nativeButton={false}
                render={<Link to="/login">Login</Link>}
              />
              <Button render={<Link to="/sign-up">Sign Up</Link>} nativeButton={false}/>
            </div>
          )}

          {/* Mobile Menu */}
          <div className="md:hidden">
            <NavigationSheet />
          </div>
        </div>
      </div>
    </nav>
  )
};

export default Navbar;
