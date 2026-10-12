//This represents the homepage of the app and each subsequent file in the "app" folder
//represents a different window

import { StyleSheet, Text, View, Image, Dimensions } from 'react-native'
import React from 'react'
import Logo from '../assets/UNESCO.png'
import { Link } from 'expo-router'

const screenWidth = Dimensions.get('window').width;
//const imageWidth = screenWidth * 1;
//const imageHeight = imageWidth * 1;

const Home = () => { 
    //By stacking square brackets and curly braces together, we can use style markers alongside
    //individualized modifiers.  If we do this, the modifiers apply in order so if we had two separate color properties
    //then the one used outside of the style marker would apply second, thus making it appear.
  return (
    <View style = {styles.container}>
    <Image source = {Logo} style = {styles.img} />

      <Text style = {[styles.title, { color: '#a2bedc' }]}>Welcome to UNES(GO)</Text>

      <Text style = {{marinTop: 10, marginBottom: 30}}>Press button below to begin </Text>

      <View style = {{alignItems: 'center'}}>
        <Link href = "/tabs/Map" style = {styles.card}>Press to begin</Link>
        <Text> </Text>
        <Link href = "/tabs/contact" style = {styles.card}>To Contact, press here</Link>
        <Text> </Text>
        <Link href = "/tabs/location" style = {styles.card}>Location</Link>
      </View>
    </View>
  )
}

export default Home

const styles = StyleSheet.create({
    container: { //So this style sub-property dictates how content will be arranged in this conainter object.  We apply this to the <view> object(?)
        flex: 1, //This property allows this container to take up the entire height of the screen
        alignItems: 'center', //This aligns content on the x-axis
        justifyContent: 'center', //This organizes objects in the y direction.
        backgroundColor: '#0069b4'
    },
    title: {
        fontWeight: 'bold',
        fontSize: 18,
    },
    link: {
        marginVertical: 15,
        borderBottomWidth: 1
    },
    card: {
        backgroundColor: '#0069b4',
        padding: 20,
        borderRadius: 25,
        boxShadow: '4px 4px rgba(14, 69, 172, 0.51)',
        alignItems: 'center'
    },
    img:{
        marginVertical: 20,
        width: 250,
        height: 250
    }
})