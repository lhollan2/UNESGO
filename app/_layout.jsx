import { StyleSheet, Text, useColorScheme, View } from 'react-native'
import React from 'react'
import { Slot, Stack, Tabss } from 'expo-router'
import { Colors } from '../constants/colors'
import { ScanProvider } from './tabs/location'

//The general purpose of this file is to create an overarching layout that will be applied to all
//pages of the app.  If I replaced the <stack /> object with a standard view + text block
//Then the app would display only that text.  The <stack /> object is basically telling the phone to load
//the pages as we have developed them but also has a built in stack that keeps track of pages that
//are navigated in and out of.  It also creates convient back buttons that can retrace our path
//ensuring that we don't have to create linked buttons between every single page.

const RootLayout = () => {
    const colorScheme = useColorScheme()
    const theme = Colors[colorScheme] ?? Colors.light
    // So we're creating a constant called theme that we then say is the same as the colors
    //found in the colors file.  We pass along the device's current light/dark setting and that
    //determines which of the color subsets that the device will use.  We use ?? as a null check
    //just in case we can't access the device's light or dark setting.


  return (
    <ScanProvider>
        <Stack screenOptions={{
            headerStyle: { backgroundColor: theme.navBackground},
            headerTintColor: theme.title,
        }}>
            <Stack.Screen name="index" options = {{ title: 'Home', headerShown: false}} />
            <Stack.Screen name="Map" options = {{ title: 'Map'}} />
            <Stack.Screen name="contact" options = {{ title: 'contact'}} />
            <Stack.Screen name="location" options = {{ title: 'Location'}} />
        </Stack>
    </ScanProvider>
  )
}

//The 'title' property allows us to change what title is shown in the header (by default it displays the file name)
//The 'headershown' property allows us to decide if the header will be shown on that page of the app at all.
//Be aware that in order for the back buttons to work, the header must be shown on that page.

//By applying properties to a 'screenOptions' block, you will blanket apply all those options across
//all pages.  However, if you then list those same properties in the individual page options,
//the individual page options will take precedent.

export default RootLayout

const styles = StyleSheet.create({})