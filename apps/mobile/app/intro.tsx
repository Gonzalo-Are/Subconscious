import { AuthButton } from "@/components/auth/AuthButton";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  type ImageSourcePropType,
  Platform,
  StatusBar,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

interface Slide {
  id: string;
  image: ImageSourcePropType;
}

const SLIDES: Slide[] = [
  {
    id: "1",
    image: (Platform.OS === "web"
      ? require("../assets/images/splash/splash-screen-slide-1.webp")
      : require("../assets/images/splash/splash-screen-slide-1.png")) as ImageSourcePropType,
  },
  {
    id: "2",
    image: (Platform.OS === "web"
      ? require("../assets/images/splash/splash-screen-slide-2.webp")
      : require("../assets/images/splash/splash-screen-slide-2.png")) as ImageSourcePropType,
  },
  {
    id: "3",
    image: (Platform.OS === "web"
      ? require("../assets/images/splash/splash-screen-slide-3.webp")
      : require("../assets/images/splash/splash-screen-slide-3.png")) as ImageSourcePropType,
  },
];

export default function IntroScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleFinish = async (route: "/(auth)/sign-in" | "/(auth)/sign-up") => {
    setIsLoading(true);
    try {
      await AsyncStorage.setItem("hasLaunched", "true");
      router.replace(route);
    } catch (error) {
      console.error("Failed to set first launch status:", error);
      // try to navigate anyway
      router.replace(route);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-neutral-900">
      <StatusBar barStyle="light-content" />

      {/* carousel */}
      <FlatList
        data={SLIDES}
        keyExtractor={(item: Slide) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        renderItem={({ item }: { item: Slide }) => (
          <View style={{ width, height }}>
            <Image source={item.image} style={{ width, height }} resizeMode="cover" />
          </View>
        )}
        initialNumToRender={1}
        maxToRenderPerBatch={1}
        windowSize={3}
      />

      {/* overlay */}
      <BlurView
        intensity={10}
        tint="light"
        className="absolute bottom-0 left-0 right-0 w-full rounded-t-3xl overflow-hidden"
        style={{ bottom: 0 }}
      >
        <View className="pb-10 pt-12 px-6 bg-white/50">
          <SafeAreaView edges={["bottom"]}>
            <View className="items-center mb-10">
              <Text className="text-neutral-900 text-4xl font-bold tracking-tight text-center mb-3">
                Subconscious
              </Text>
              <Text className="text-neutral-600 text-lg text-center font-medium">
                Track your subscriptions.
              </Text>
            </View>

            <View className="flex-row gap-4 w-full max-w-md mx-auto">
              <View className="flex-1">
                <AuthButton onPress={() => handleFinish("/(auth)/sign-in")} isLoading={isLoading}>
                  Sign in
                </AuthButton>
              </View>

              <View className="flex-1">
                <AuthButton
                  variant="secondary"
                  onPress={() => handleFinish("/(auth)/sign-up")}
                  isLoading={isLoading}
                  className="bg-white border-white shadow-sm"
                >
                  Sign up
                </AuthButton>
              </View>
            </View>
          </SafeAreaView>
        </View>
      </BlurView>
    </View>
  );
}
