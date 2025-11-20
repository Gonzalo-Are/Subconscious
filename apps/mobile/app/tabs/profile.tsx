import { UserProfile } from "@clerk/clerk-expo/web"; // o "@clerk/clerk-react" si es web normal
import { View } from "react-native";


export default function ProfilePage() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center", // centra verticalmente
        alignItems: "center",     // centra horizontalmente
        padding: 20
      }}
    >
      <UserProfile />
    </View>
  );
}
