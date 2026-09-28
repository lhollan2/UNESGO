import { StyleSheet, Text, View, Image } from 'react-native'
import { Link } from 'expo-router'
import Logo from '../assets/Diver.png'
import React, { useState } from "react";
import { Host, Picker } from "@expo/ui";

export default function PickerTest() {
    const [language, setLanguage] = useState("name_en");

    return (
        <View style={{ flex: 1 }}>
            <Host matchContents>
                <Picker
                    appearance="menu"
                    selectedValue={language}
                    onValueChange={setLanguage}
                >
                    <Picker.Item
                        label="English"
                        value="name_en"
                    />
                    <Picker.Item
                        label="Français"
                        value="name_fr"
                    />
                    <Picker.Item
                        label="Español"
                        value="name_es"
                    />
                </Picker>
            </Host>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { //So this style sub-property dictates how content will be arranged in this conainter object.  We apply this to the <view> object(?)
        flex: 1, //This property allows this container to take up the entire height of the screen
        alignItems: 'center', //This aligns content on the x-axis
        justifyContent: 'center', //This organizes objects in the y direction.
        backgroundColor: '#107c53'
    },
    title: {
        fontWeight: 'bold',
        fontSize: 18,
    },
    card: {
        background: '#eee',
        padding: 20,
        borderRadius: 5,
        boxShadow: '4px 4px rgba(0,0,0,0.1)'
    },
    link: {
        marginVertical: 10,
        borderBottomWidth: 1
    },
    img:{
        marginVertical: 20,
        width: 300,
        height: 300
    }
})