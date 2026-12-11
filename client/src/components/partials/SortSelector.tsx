import { selectedRelevanceId } from "@/store/Slices/genreSlice";
import { RootState } from "@/store/store";

import { Button, Flex, Menu, Portal } from "@chakra-ui/react";
import { BsChevronDown } from "react-icons/bs";
import { useDispatch, useSelector } from "react-redux";

const SortSelector = () => {
  const dispatch = useDispatch();
  const selectedSortValue = useSelector(
    (state: RootState) => state.genre.selectedRelevance
  );

  // List of possible sort options
  const sortOrders = [
    { value: "", label: "Relevance" },
    { value: "-added", label: "Date Added" },
    { value: "name", label: "Name (A-Z)" },
    { value: "-released", label: "Newest Release" },
    { value: "-metacritic", label: "Highest Rated" },
    { value: "-rating", label: "Top User Rating" },
  ];

    // Find the label of the current sort order
  const selectedLabel =
    sortOrders.find((order) => order.value === selectedSortValue)?.label ||
    'Relevance';

// Handle when the user picks a sort option
  const onSelectSortOrder = (id: string) => {
    dispatch(selectedRelevanceId(id));
    // Find the chosen sort option
        const selected = sortOrders.find((p) => p.value === id);
        if (selected) {
            selectedRelevanceId(selected.value);
        }
  };

  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button variant="outline" size="sm" p=".75rem" rounded={4}>
          <Flex align="center" gap={1}>
            Order by: {selectedLabel}
            <BsChevronDown />
          </Flex>
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            {sortOrders.map((order) => (
              <Menu.Item
                p=".75rem"
                key={order.value}
                value={order.value}
                onClick={() => onSelectSortOrder(order.value)}
                cursor="pointer"
              >
                {order.label}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
};

export default SortSelector;
