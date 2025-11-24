import { SignUp } from '@clerk/clerk-expo/web';
import { View, StyleSheet } from 'react-native';

export default function SignUpPage() {
  return (
    <View style={styles.container}>
      <SignUp 
      signInUrl="/sign-in"/>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, // Takes full screen height
    justifyContent: 'center', // Centers content vertically
    alignItems: 'center', // Centers content horizontally
    padding: 20, // Optional: Add some padding if you need space around the content
    backgroundColor: '#5fc9ac',
  },
});
