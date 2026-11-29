export type RootStackParamList = {
  Home: undefined;
  Details: {
    productId: string;
    name: string;
    description: string;
    quantity: number;
    price: number;
    image?: string;
  };
};
