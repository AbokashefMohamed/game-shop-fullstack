import { RootState } from "@/store/store";
import { useState } from "react";
import { toaster } from "@/components/ui/toaster";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Input,
  Stack,
  Heading,
  Flex,
  Alert,
  createListCollection,
  Field,
} from "@chakra-ui/react";
import SelectPaymentMethod from "./SelectPaymentMethod";
import { clearCart } from "@/store/Slices/cartSlice";
import usePost from "@/hooks/usePost";
import { orderAdded } from "@/store/Slices/ordersSlice";
import { CreateOrderRequest } from "@/types/order";

const CheckoutForm: React.FC = () => {
  const dispatch = useDispatch();
  const { items } = useSelector((state: RootState) => state.cart); // Get the products from the cart
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [telefon, setTelefon] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string[]>(["Credit Card"]);

  const navigate = useNavigate();

  const DATABASE_API_URL = import.meta.env.VITE_DATABASE_API_URL;
  // Use the usePost hook to make an order
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error, loading, postData } = usePost<any>(
    `${DATABASE_API_URL}/api/orders`
  );

  // Runs when the user confirms the order
  const handleSubmit = async () => {
    if (!localStorage.getItem("token")) {
      toaster.create({
        title: "Authentication Required",
        description: "You must be logged in to place an order.",
        type: "warning",
      });
      return;
    }

    // Change the products to the right format
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mappedItems = items.map((item: any) => ({
      game: item.game.id,
      quantity: item.quantity,
      isRental: item.isRental,
      rentalDuration: item.isRental ? item.rentalDuration : 0,
    }));

    // Build the order
    const orderRequest: CreateOrderRequest = {
      items: mappedItems,
      paymentMethod: paymentMethod[0],
      name,
      email,
      address,
      telefon,
    };

    // Send the order to the server
    try {
      const result = await postData(orderRequest);
      if (result) {
        dispatch(orderAdded(result)); // Add the order to Redux
        toaster.create({
          title: "Order Created",
          description: `Order ID: ${result._id} — Total: ${result.totalPrice} SEK`,
          type: "success",
        });

        dispatch(clearCart()); // Empty the cart
        localStorage.removeItem("cart");
        setTimeout(() => {
          navigate(`/receipt/${result._id}`);
        }, 1000);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toaster.create({
        title: "Order Failed",
        description: err.message || "Something went wrong.",
        type: "error",
      });
    }
  };

  const frameworks = createListCollection({
    items: [
      { label: "Credit Card", value: "Credit Card" },
      { label: "PayPal", value: "PayPal" },
      { label: "Swish", value: "Swish" },
    ],
  });

  return (
    <Flex justify="center" align="center" minH="100vh" p={4}>
      <Box
        p={8}
        rounded="xl"
        shadow="lg"
        w="full"
        maxW="500px"
        border="1px solid"
        borderColor="gray.200"
      >
        <Heading size="lg" mb={6} textAlign="center">
          Checkout
        </Heading>

        <Stack gap={4}>
          <Field.Root>
            <Field.Label>Name</Field.Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
            />
          </Field.Root>

          <Field.Root>
            <Field.Label>Email</Field.Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
          </Field.Root>

          <Field.Root>
            <Field.Label>Address</Field.Label>
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your address"
            />
          </Field.Root>

          <Field.Root>
            <Field.Label>Phone Number</Field.Label>
            <Input
              value={telefon}
              onChange={(e) => setTelefon(e.target.value)}
              placeholder="Enter your phone number"
            />
          </Field.Root>

          <Field.Root>
            <Field.Label>Payment Method</Field.Label>
            <SelectPaymentMethod
              collection={frameworks}
              value={paymentMethod}
              onChange={(val) => setPaymentMethod(val)}
            />
          </Field.Root>

          <Button
            colorScheme="green"
            size="lg"
            mt={4}
            loading={loading}
            onClick={handleSubmit}
            w="full"
          >
            Confirm Order
          </Button>

          {error && (
            <Alert.Root status="info" mt={4} rounded="md">
              <Alert.Indicator />
              <Alert.Title>{error}</Alert.Title>
            </Alert.Root>
          )}
          {data && data.length !== 0 && (
            <Alert.Root status="success" mt={4} rounded="md">
              <Alert.Indicator />
              <Alert.Title>Order ID: {data._id}, Total: {data.totalPrice} SEK</Alert.Title>
            </Alert.Root>
          )}
        </Stack>
      </Box>
    </Flex>
  );
};

export default CheckoutForm;
