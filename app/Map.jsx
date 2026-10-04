import { StyleSheet, Text, View, Image } from 'react-native'
import { Link } from 'expo-router'
import Logo from '../assets/Diver.png'
import React, { useState } from "react";
import { Host, Picker } from "@expo/ui";
import { ScanProvider, useScan } from './location';
import MapView from 'react-native-maps';

export default function About() {

    return (
        <View style={{ flex: 1 }}>
            <MapView style={{ flex: 1 }} />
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