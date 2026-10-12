import { StyleSheet, Text, View, Image } from 'react-native'
import React from 'react'
import { Link } from 'expo-router'
import Logo from '../../assets/hoknomkja8wa1.png'

const Contact = () => {
  return (
    <View style = {styles.container}>

        <Text style = {[styles.title, { color: '#a2bedc' }]}>Created by Logan Hollander</Text>
        <Text style = {{ color: '#a2bedc' }}>Email: lhollan2@unca.edu</Text>
    </View>
  )
}

//Code Cold Storage:
//        <View>
//            <Link href = "/" style = {styles.card}>Return Home</Link>
//        </View>

export default Contact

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
        backgroundColor: '#107c49',
        padding: 20,
        borderRadius: 25,
        boxShadow: '4px 4px rgba(0,0,0,0.1)',
        alignContent: 'center'
    },
    link: {
        marginVertical: 10,
        borderBottomWidth: 1
    },
    img:{
        marginVertical: 20,
        width: 600,
        height: 600
    }
})