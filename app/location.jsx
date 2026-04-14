import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, Button } from "react-native";
import * as Location from "expo-location";

export default function App() {
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const [subscription, setSubscription] = useState(null);
    const [targetLat, setTargetLat] = useState(null);
    const [targetLon, setTargetLon] = useState(null);
    const [latestLat, setLatestLat] = useState(null);
    const [latestLon, setLatestLon] = useState(null);
    const [lastDistance, setLastDistance] = useState(null);
    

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
            timeInterval: 5000, 
            distanceInterval: 5
        }, 
        async (newLocation) => {
            /*
                I could put a check here to update the location but I think it might be unnecessary because the tracking is still going to happen
                whether I update the variable or not so running an if(delta_coordinates) check would just be an additional calculation.


            */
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
            setTargetLat(null);
            setTargetLon(null);
        }
    };

    const TowerTest = () => {
        setTargetLat(48.8584);
        setTargetLon(2.2945);
    }

    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        const toRad = (value) => (value * Math.PI) / 180;

        const dLat = toRad(lat2 - lat1) / 2;
        const dLon = toRad(lon2 - lon1) / 2;

        const a =
            Math.sin(dLat) * Math.sin(dLat) +
            Math.cos(toRad(lat1)) *
                Math.cos(toRad(lat2)) *
                Math.sin(dLon) *
                Math.sin(dLon);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));


        setLastDistance(6371 * c);
        return 6371 * c;
    }

    return (
        <View style = {styles.container}>
            <View style = {[styles.card, {marginVertical: 5}]}>
            <Button title="Get Location" onPress={getLocation} />
            </View>
            {location && (
                <Text>
                    Lat: {location.coords.latitude}, Lon: {location.coords.longitude}
                </Text>
            )}

            {address && <Text>Location: {address}</Text>}

            {errorMsg && <Text> {errorMsg}</Text>}
            <View style = {[styles.card, {marginVertical: 5}]}>
            <Button title = "Stop Tracking" color = "#eee" onPress={stopTracking}/>
            </View>

            <View style = {[styles.card, {marginVertical: 5}]}>
            <Button title = "Eiffel Tower Coordinates" onPress= {TowerTest}/>
            </View>

            {(targetLat !== null) && (location) && (
                <Text style = {{alignItems: 'center'}}>
                    Target Latitude: {targetLat}, Target Longitude: {targetLon}
                </Text>
            )}

            <View style = {[styles.card, {marginVertical: 5}]}>
            <Button title = "Eiffel Tower Distance"/>
            </View>

            {(targetLat !== null) && (location) && (
                <Text style = {{alignItems: 'center'}}>
                    Total Distance (in km): {calculateDistance(location.coords.latitude, location.coords.longitude, targetLat, targetLon)}
                </Text>
            )}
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