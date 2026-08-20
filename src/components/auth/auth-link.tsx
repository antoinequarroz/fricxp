import { Link, type Href } from "expo-router";
import { Text } from "react-native";

export function AuthLink({ href, label }: { href: Href; label: string }) {
  return (
    <Link href={href} asChild>
      <Text
        accessibilityRole="link"
        className="py-2 text-center text-sm font-bold text-menthe-700"
      >
        {label}
      </Text>
    </Link>
  );
}
