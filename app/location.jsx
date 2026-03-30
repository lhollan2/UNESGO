import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, Button } from "react-native";
import * as Location from "expo-location";

export default function App() {
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const [subscription, setSubscription] = useState(null);

    const getLocation = async () => {
        // Request User's Permission

        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
            setErrorMsg("Permission to access location was denied");
            return;
        }

        // Start watching position
        const sub = await Location.watchPositionAsync(
        {
            accuracy: Location.Accuracy.High, 
            timeInterval: 1000, 
            distanceInterval: 5
        }, 
        async (newLocation) => {

            setLocation(newLocation);
            // Convert to human-readable address
            let addr = await Location.reverseGeocodeAsync(newLocation.coords);
            if (addr.length > 0) {
                const a = addr[0];
                setAddress(`${a.city}, ${a.region}, ${a.country}`);
            }
        }
    );

    setSubscription(sub);

};

    const stopTracking = () => {
        if(subscription) {
            subscription.remove();
            setSubscription(null);
            setAddress(null);
            setLocation(null);
        }
    };

    return (
        <View style = {styles.container}>
            <Button title="Get Location" onPress={getLocation} />

            {location && (
                <Text>
                    Lat: {location.coords.latitude}, Lon: {location.coords.longitude}
                </Text>
            )}

            {address && <Text>Location: {address}</Text>}

            {errorMsg && <Text> {errorMsg}</Text>}

            <Button title = "Stop Tracking" onPress={stopTracking}/>
        </View>
    );
}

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