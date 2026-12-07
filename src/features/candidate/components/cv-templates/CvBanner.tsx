import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";
import type { CvData } from "@/src/features/candidate/generate-cv/types";
import { RichText } from "../CvShared";

const NAVY = "#1e3a5f";
const ACCENT = "#93c5fd";

const s = StyleSheet.create({
    page: { fontSize: 10, fontFamily: "Helvetica", color: "#1f2937", lineHeight: 1.4 },
    banner: {
        backgroundColor: NAVY,
        paddingHorizontal: 40,
        paddingVertical: 28,
        flexDirection: "row",
        alignItems: "center",
    },
    bannerText: { flex: 1 },
    photo: { width: 76, height: 76, borderRadius: 38, objectFit: "cover", marginLeft: 16 },
    name: { fontSize: 24, fontFamily: "Helvetica-Bold", color: "#ffffff", lineHeight: 1.25 },
    title: { fontSize: 12, color: ACCENT, marginTop: 3 },
    contact: { fontSize: 9, color: "#cbd5e1", marginTop: 6 },
    body: { paddingHorizontal: 40, paddingBottom: 32 },
    sectionTitle: {
        fontSize: 11,
        fontFamily: "Helvetica-Bold",
        textTransform: "uppercase",
        color: NAVY,
        borderBottomWidth: 1.5,
        borderBottomColor: NAVY,
        paddingBottom: 3,
        marginTop: 16,
        marginBottom: 8,
    },
    row: { flexDirection: "row", justifyContent: "space-between" },
    bold: { fontFamily: "Helvetica-Bold" },
    muted: { color: "#6b7280" },
    item: { marginBottom: 8 },
    chips: { flexDirection: "row", flexWrap: "wrap" },
    chip: {
        backgroundColor: "#e0ecfa",
        color: NAVY,
        fontSize: 9,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
        marginRight: 5,
        marginBottom: 5,
    },
    referencesRow: { flexDirection: "row", marginBottom: 8 },
    referenceItem: { flex: 1, paddingRight: 12 },
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <>
            <Text style={s.sectionTitle}>{title}</Text>
            {children}
        </>
    );
}

export default function CvBanner({ data }: { data: CvData }) {
    const contact = [data.email, data.phone, data.location].filter(Boolean).join("  •  ");

    return (
        <Document title={`${data.fullName} - CV`} author={data.fullName}>
            <Page size="A4" style={s.page}>
                <View style={s.banner}>
                    <View style={s.bannerText}>
                        <Text style={s.name}>{data.fullName}</Text>
                        {!!data.title && <Text style={s.title}>{data.title}</Text>}
                        <Text style={s.contact}>{contact}</Text>
                    </View>
                    {!!data.profile && <Image src={data.profile} style={s.photo} />}
                </View>

                <View style={s.body}>
                    {!!data.summary && (
                        <Section title="Summary">
                            <RichText value={data.summary} />
                        </Section>
                    )}

                    {data.skills.length > 0 && (
                        <Section title="Skills">
                            <View style={s.chips}>
                                {data.skills.filter(Boolean).map((skill, i) => (
                                    <Text key={i} style={s.chip}>{skill}</Text>
                                ))}
                            </View>
                        </Section>
                    )}

                    {data.experience.length > 0 && (
                        <Section title="Work Experience">
                            {data.experience.map((e, i) => (
                                <View key={i} style={s.item} wrap={false}>
                                    <View style={s.row}>
                                        <Text style={s.bold}>{e.position}</Text>
                                        <Text style={s.muted}>{e.startDate} – {e.endDate || "Present"}</Text>
                                    </View>
                                    <Text style={s.muted}>{e.company}</Text>
                                    <RichText value={e.jobResponsibility} />
                                </View>
                            ))}
                        </Section>
                    )}

                    {data.education.length > 0 && (
                        <Section title="Education">
                            {data.education.map((e, i) => (
                                <View key={i} style={s.item} wrap={false}>
                                    <View style={s.row}>
                                        <Text style={s.bold}>{e.school}</Text>
                                        <Text style={s.muted}>{e.startDate} – {e.endDate || "Present"}</Text>
                                    </View>
                                    <Text style={s.muted}>{e.degree}</Text>
                                    <Text style={s.muted}>{e.major}</Text>
                                </View>
                            ))}
                        </Section>
                    )}

                    {data.languages.length > 0 && (
                        <Section title="Languages">
                            {data.languages.map((l, i) => (
                                <View key={i} style={s.row}>
                                    <Text>{l.name}</Text>
                                    {!!l.level && <Text style={s.muted}>{l.level}</Text>}
                                </View>
                            ))}
                        </Section>
                    )}

                    {data.achievements.length > 0 && (
                        <Section title="Achievements">
                            {data.achievements.map((a, i) => (
                                <View key={i} style={s.item} wrap={false}>
                                    <View style={s.row}>
                                        <Text style={s.bold}>{a.title}</Text>
                                        {!!a.date && <Text style={s.muted}>{a.date}</Text>}
                                    </View>
                                    <RichText value={a.description} />
                                </View>
                            ))}
                        </Section>
                    )}

                    {data.references.length > 0 && (
                        <Section title="References">
                            {Array.from({ length: Math.ceil(data.references.length / 2) }, (_, rowIndex) => {
                                const pair = data.references.slice(rowIndex * 2, rowIndex * 2 + 2);
                                return (
                                    <View key={rowIndex} style={s.referencesRow} wrap={false}>
                                        {pair.map((r, i) => (
                                            <View key={i} style={s.referenceItem}>
                                                <Text style={s.bold}>{r.name}</Text>
                                                {(r.position || r.company) && (
                                                    <Text style={s.muted}>
                                                        {[r.position, r.company].filter(Boolean).join("\u00A0\u00A0at ")}
                                                    </Text>
                                                )}
                                                {!!r.email && <Text style={s.muted}>{r.email}</Text>}
                                                {!!r.phone && <Text style={s.muted}>{r.phone}</Text>}
                                            </View>
                                        ))}
                                        {pair.length === 1 && <View style={s.referenceItem} />}
                                    </View>
                                );
                            })}
                        </Section>
                    )}
                </View>
            </Page>
        </Document>
    );
}