import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
} from 'recharts';
import { chartsService } from '../services/chartsService';

const COLORS = ['#8B5CF6', '#EC4899', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '10px 14px' }}>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, marginBottom: 4 }}>{label}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} style={{ color: entry.color, fontSize: 14, fontWeight: 600 }}>
            {entry.value} {entry.name}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

interface ChartsProps {
  theme?: string;
}

export const Charts = ({ theme = 'dark' }: ChartsProps) => {
  const [genreData, setGenreData] = useState<any[]>([]);
  const [topSongs, setTopSongs] = useState<any[]>([]);
  const [albumsData, setAlbumsData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const isDark = theme === 'dark';
  const cardBg = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
  const cardBorder = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
  const textColor = isDark ? '#fff' : '#0a0a0a';
  const textMuted = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.5)';
  const axisColor = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [songs, albums] = await Promise.all([
          chartsService.getSongsData(),
          chartsService.getAlbumsData(),
        ]);
        setGenreData(chartsService.groupByGenre(songs));
        setTopSongs(chartsService.topSongsByPlays(songs));
        setAlbumsData(chartsService.albumsByYear(albums));
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const cardStyle = {
    background: cardBg,
    border: '1px solid ' + cardBorder,
    borderRadius: 16,
    padding: 24,
  };

  const emptyStyle = {
    height: 200,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: textMuted,
    fontSize: 13,
  };

  if (isLoading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 24 }}>
        {[...Array(3)].map((_, i) => (
          <div key={i} style={{ ...cardStyle, height: 280 }} />
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 24 }}>

      {/* Top Canciones */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        style={cardStyle}
      >
        <p style={{ color: textColor, fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Top Canciones</p>
        <p style={{ color: textMuted, fontSize: 12, marginBottom: 20 }}>Por reproducciones</p>
        {topSongs.length === 0 ? (
          <div style={emptyStyle}>Sin datos aún</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={topSongs} layout="vertical">
              <XAxis type="number" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="plays" radius={[0, 6, 6, 0]}>
                {topSongs.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </motion.div>

      {/* Géneros */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.9 }}
        style={cardStyle}
      >
        <p style={{ color: textColor, fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Géneros</p>
        <p style={{ color: textMuted, fontSize: 12, marginBottom: 20 }}>Distribución de canciones</p>
        {genreData.length === 0 ? (
          <div style={emptyStyle}>Sin datos aún</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={genreData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                {genreData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value: string) => (
                  <span style={{ color: textColor, fontSize: 11 }}>{value}</span>
                ) as any}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </motion.div>

      {/* Álbumes por año */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 1.0 }}
        style={cardStyle}
      >
        <p style={{ color: textColor, fontWeight: 600, fontSize: 15, marginBottom: 4 }}>Álbumes por año</p>
        <p style={{ color: textMuted, fontSize: 12, marginBottom: 20 }}>Lanzamientos históricos</p>
        {albumsData.length === 0 ? (
          <div style={emptyStyle}>Sin datos aún</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={albumsData}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="value" stroke="#8B5CF6" strokeWidth={2} dot={{ fill: '#8B5CF6', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </motion.div>
    </div>
  );
};