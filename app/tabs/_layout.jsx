
import React from 'react'
import { Tabs } from 'expo-router'
import Ionicons from '@expo/vector-icons/Ionicons'

const TabsLayout = () => {
    return (
        <Tabs
            screenOptions={{
                headerShown: true,
                tabBarActiveTintColor: '#2563eb',
                tabBarInactiveTintColor: '#888888',
                tabBarStyle: {
                    height: 65,
                    paddingTop: 5,
                    paddingBottom: 5,
                },
            }}
        >
            <Tabs.Screen
                name="location"
                options={{
                    title: 'Location',
                    tabBarLabel: 'Location',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="location"
                            color={color}
                            size={size}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="Map"
                options={{
                    title: 'Map',
                    tabBarLabel: 'Map',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="map"
                            color={color}
                            size={size}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="contact"
                options={{
                    title: 'Visited Sites',
                    tabBarLabel: 'Visited',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons
                            name="checkmark-circle"
                            color={color}
                            size={size}
                        />
                    ),
                }}
            />
        </Tabs>
    )
}

export default TabsLayout
