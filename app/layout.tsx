import "./style.css";
import Console from "./console";
export const metadata = {
  title: "NetScope · Multi-branch network",
  description:
    "Interactive network simulation for Hyderabad, Karachi and Lahore.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Console />
        {children}
      </body>
    </html>
  );
}
