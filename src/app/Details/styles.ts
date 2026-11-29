import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F3F8",
  },

  containerContent: {
    padding: 24,
  },

  content: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 24,
    gap: 12,
  },

  image: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    marginBottom: 4,
  },

  imagePlaceholder: {
    backgroundColor: "#E4E6EC",
    alignItems: "center",
    justifyContent: "center",
  },

  label: {
    fontSize: 14,
    color: "#60646C",
  },

  value: {
    fontSize: 18,
    fontWeight: "600",
    color: "#202124",
  },

  price: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2C46B1",
  },
});