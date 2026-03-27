//This represents the homepage of the app and each subsequent file in the "app" folder
//represents a different window

import { StyleSheet, Text, View, Image, Dimensions } from 'react-native'
import React from 'react'
import Logo from '../assets/UNESCO.png'

const screenWidth = Dimensions.get('window').width;
//const imageWidth = screenWidth * 1;
//const imageHeight = imageWidth * 1;

const Home = () => {
  return (
    <View style = {styles.container}>
    <Image source = {Logo} style = {styles.img} />

      <Text style = {styles.title}>Welcome to UNESCO Map</Text>

      <Text style = {{marinTop: 10, marginBottom: 30}}>Press button below to begin </Text>

      <View style = {styles.card}>
        <Text>Press to begin</Text>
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
        fontSize: 18
    },
    card: {
        background: '#eee',
        padding: 20,
        borderRadius: 5,
        boxShadow: '4px 4px rgba(0,0,0,0.1)'
    },
    img:{
        marginVertical: 20,
        width: 250,
        height: 250
    }
})