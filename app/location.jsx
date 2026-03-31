import React, { useState, useEffect } from "react";
import { Text, View, Button } from "react-native";
import * as Location from "expo-location";

export default function App() {
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const getLocation = async () => {
    // Request permission
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      setErrorMsg("Permission to access location was denied");
      return;
    }

    // Get coordinates
    let loc = await Location.getCurrentPositionAsync({});
    setLocation(loc);

    // Convert to human-readable address
    let addr = await Location.reverseGeocodeAsync(loc.coords);
    if (addr.length > 0) {
      const a = addr[0];
      setAddress(`${a.city}, ${a.region}, ${a.country}`);
    }
  };

  return (
    <View style={{ marginTop: 50 }}>
      <Button title="Get Location" onPress={getLocation} />

      {location && (
        <Text>
          Lat: {location.coords.latitude}, Lon: {location.coords.longitude}
        </Text>
      )}

      {address && <Text>Location: {address}</Text>}

      {errorMsg && <Text>{errorMsg}</Text>}
    </View>
  );
}