import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';
import { ScanProvider, useScan } from './location';

const storageKey = 'savedSites';
const detailsKey = 'savedDetails';

export default function Contact() {
    const {siteList} = useScan();
    const [savedSites, setSavedSites] = useState([]);
    const [savedDetails, setSavedDetails] = useState({});
    const [isLoaded, setIsLoaded] = useState(false);


    useEffect(() => {
        async function loadSavedSites() {
            try{
                const storedValue = await AsyncStorage.getItem(storageKey);
                const storedDetails = await AsyncStorage.getItem(detailsKey);
                setSavedSites(storedValue ? JSON.parse(storedValue) :[]);
                setSavedDetails(storedDetails ? JSON.parse(storedDetails) : {});
            } catch (error) {
                console.error('Error loading saved sites:', error);
            } finally {
                setIsLoaded(true);
            }
        }

        loadSavedSites();
    }, []);

    async function toggleSite(site) {
        const siteId = String(site.id_no);
        const alreadySaved = savedSites.includes(siteId);
        const newSavedSites = alreadySaved ? savedSites.filter(id => id !== siteId) : [...savedSites, siteId];
        const newSavedDetails = {...savedDetails};
        if (alreadySaved) {
            delete newSavedDetails[siteId];
        } else {
            newSavedDetails[siteId] = {id_no: siteId, name_en: site.name_en, category: site.category, coordinates: site.coordinates};
        }

        setSavedSites(newSavedSites);
        setSavedDetails(newSavedDetails);

        try {
            await AsyncStorage.multiSet([[storageKey, JSON.stringify(newSavedSites)],[detailsKey, JSON.stringify(newSavedDetails)]]);
        } catch (error) {
            console.error('Error saving sites:', error);
        }
    }

    if (!isLoaded) {
        return null;
    }

    const visitedSites = savedSites.map(siteId => {
        const scannedSite = siteList?.find(
            site => String(site.id_no) === siteId
        );

        return savedDetails[siteId] || scannedSite || {
            id_no: siteId,
            name_en: `Previously saved site (${siteId})`
        };
    });

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            <Text style={styles.heading}>Nearby Sites</Text>

            {siteList?.map(site => {
                const siteId = String(site.id_no);
                const isChecked = savedSites.includes(siteId);

                return (
                    <Pressable
                        key={siteId}
                        style={styles.siteRow}
                        onPress={() => toggleSite(site)}
                    >
                        <Text style={styles.siteText}>
                            {isChecked ? '☑' : '☐'} {site.name_en}
                        </Text>
                    </Pressable>
                );
            })}

            <Text style={styles.heading}>
                Visited Sites ({visitedSites.length})
            </Text>

            {visitedSites.length === 0 ? (
                <Text style={styles.emptyText}>
                    You haven't marked any sites as visited yet.
                </Text>
            ) : (
                visitedSites.map(site => (
                    <View
                        key={String(site.id_no)}
                        style={styles.visitedRow}
                    >
                        <Text style={styles.checkmark}>✓</Text>
                        <Text style={styles.siteText}>
                            {site.name_en}
                        </Text>
                    </View>
                ))
            )}
        </ScrollView>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#107c53'
    },
    content: {
        padding: 16,
        paddingBottom: 32
    },
    heading: {
        fontSize: 22,
        fontWeight: 'bold',
        color: 'white',
        marginTop: 12,
        marginBottom: 12
    },
    siteRow: {
        paddingVertical: 10,
        paddingHorizontal: 8
    },
    visitedRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 8,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: 'rgba(255,255,255,0.35)'
    },
    siteText: {
        fontSize: 16,
        color: 'white',
        flexShrink: 1
    },
    checkmark: {
        color: 'white',
        fontSize: 20,
        marginRight: 12
    },
    emptyText: {
        fontSize: 16,
        color: 'white',
        paddingVertical: 12
    }
});