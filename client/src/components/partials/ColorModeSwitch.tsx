import { HStack, Switch, Text, IconButton, useMediaQuery } from "@chakra-ui/react"
import { useColorMode } from "../ui/color-mode"
import { LuMoon, LuSun } from "react-icons/lu"

const ColorModeSwitch = () => {
  const { toggleColorMode, colorMode } = useColorMode();  // Get the function to change the color theme and the current theme
  const [isMobile] = useMediaQuery(["(max-width: 500px)"]); // Check if the screen width is small


  if (isMobile) {
    return (
      <IconButton
        onClick={toggleColorMode}
        variant="outline"
        size="sm"
        aria-label="Toggle color mode"
      >{colorMode === "light" ? <LuSun /> : <LuMoon />}</IconButton>
    )
  }

  return (
    <HStack>
      <Switch.Root
        colorPalette="teal"
        checked={colorMode === "dark"}
        onChange={toggleColorMode}
      >
        <Switch.HiddenInput />
        <Switch.Control />
        <Switch.Label />
      </Switch.Root>
      <Text whiteSpace="nowrap">
        {colorMode === "light" ? "Light Mode" : "Dark Mode"}
      </Text>
    </HStack>
  )
}

export default ColorModeSwitch
