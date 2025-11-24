import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useFonts } from "expo-font";
import { Slot, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "react-native-reanimated";
import "@/polyfills";
import { JazzAndAuth } from "@/components/jazz/withClerk";
import Theme from "@/constants/Colors";
import { ClerkProvider, useClerk } from "@clerk/clerk-expo";
import { useAuth } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";
import { dark } from '@clerk/themes'
import { StyleSheet } from 'react-native';
import "@/constants/global.css";

export const unstable_settings = {
  initialRouteName: "/(tabs)",
};

const customAppearance = {
  variables: {
    colorPrimary: '#5fc9ac',           
    colorBackground: '#FFFFFF',        
    colorText: '#222222',              
    colorTextSecondary: '#777777',     
    colorInputBackground: '#FFFFFF',   
    colorInputText: '#222222',         
  },

  elements: {

    
    card: {
      backgroundColor: '#FFFFFF',
      borderRadius: 12,
      paddingVertical: 20,             
      paddingHorizontal: 20,           
      ...StyleSheet.create({
        shadow: {
          shadowColor: '#AAAAAA', 
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,    
          shadowRadius: 10,
          elevation: 5, 
        },
      }).shadow,
    },

    headerTitle: {
      fontSize: 26, 
      fontWeight: '700',
      marginBottom: 5, 
      textAlign: 'center', 
    },
    headerSubtitle: {
      fontSize: 14, 
      marginBottom: 20, 
      textAlign: 'center',
    },

    socialButtonsBlockButton: {
      flex: 1, 
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#DDDDDD', 
      backgroundColor: '#FFFFFF', 
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 0, 
    },
    socialButtonsBlockButtonText: {
       
        fontSize: 0, 
        color: 'transparent', 
    },
    socialButtonsBlock: {
        flexDirection: 'row',
        justifyContent: 'space-between', 
        gap: 10, 
        marginBottom: 25, 
    },
    formFieldSeparator: {
        marginBottom: 15,
        color: '#777777',
    },
    
   
    formFieldRow: {
        marginBottom: 10, 
    },

    formFieldSeparatorText: {
        color: '#777777', 
    },
    
   
    identityPreview: {
        color: '#5fc9ac', 
        fontSize: 14,
        fontWeight: '500',
        alignSelf: 'flex-end', 
        marginBottom: 5, 
    },
    
    formFieldActionText: { 
        color: '#5fc9ac',
        fontWeight: '500',
    },
    
    
    formFieldLabel: {
      color: '#222222', 
      fontWeight: '500',
      marginBottom: 5, 
    },
    formFieldInput: {
      height: 45, 
      paddingHorizontal: 15,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#BBBBBB',
      backgroundColor: '#FFFFFF',
    },

   
    formButtonPrimary: {
      height: 45, 
      borderRadius: 8,
      marginTop: 20, 
      marginBottom: 15, 
    },
    formButtonPrimaryText: {
      fontSize: 17, 
      fontWeight: '600',
      color: '#FFFFFF',
    },
    
    
    footerActionText: {
        color: '#777777',
        fontSize: 13,
        textAlign: 'center',
    },
    footerActionLink: {
        color: '#5fc9ac',
        fontWeight: '600',
    },
    rootFooter: { 
        marginTop: 15, 
        alignItems: 'center',
    },
  },
};

export default function RootLayout() {
  const segments = useSegments();
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    ...FontAwesome.font,
  });

  useEffect(() => {
    if (error) throw error;
    if (loaded) SplashScreen.hideAsync();
  }, [error, loaded]);

  if (!loaded) return null;

  return (
    <body >
      <ClerkProvider
        tokenCache={tokenCache}
        appearance={customAppearance}
      
      >
        <JazzAndAuth>
          <AuthGate segments={segments} />
        </JazzAndAuth>
      </ClerkProvider>
    </body>
  );
}

// ✅ AuthGate handles routing logic and renders Slot
function AuthGate({ segments }: { segments: string[] }) {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoaded) return;

    const isInAuthGroup = segments[0] === "(auth)";

    // 🔹 Allow sign-in & sign-up pages when NOT signed in
    if (!isSignedIn && !isInAuthGroup) {
      router.replace("/(auth)/sign-in");
      return;
    }

    // 🔹 Redirect signed-in users away from auth pages
    if (isSignedIn && isInAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [isSignedIn, isLoaded, segments, router.replace]);

  return <Slot />;
}
