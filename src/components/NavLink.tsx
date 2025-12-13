import { Link, LinkProps } from "react-router-dom";
import { cn } from "@/lib/utils";

interface NavLinkProps extends LinkProps {
  className?: string;
  end?: boolean;
}

export const NavLink = ({ className, children, to, end, ...props }: NavLinkProps) => {
  return (
    <Link to={to} className={cn(className)} {...props}>
      {children}
    </Link>
  );
};
