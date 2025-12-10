import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';

const IVCurveChart = () => {
  // Data points for irradiance curves
  const irradianceData = [
    { voltage: 0, i1000: 13.5, i800: 10.8, i600: 8.1, i400: 5.4, i200: 2.7 },
    { voltage: 5, i1000: 13.5, i800: 10.8, i600: 8.1, i400: 5.4, i200: 2.7 },
    { voltage: 10, i1000: 13.5, i800: 10.8, i600: 8.1, i400: 5.4, i200: 2.7 },
    { voltage: 15, i1000: 13.5, i800: 10.8, i600: 8.1, i400: 5.4, i200: 2.7 },
    { voltage: 20, i1000: 13.5, i800: 10.8, i600: 8.1, i400: 5.4, i200: 2.7 },
    { voltage: 25, i1000: 13.5, i800: 10.8, i600: 8.1, i400: 5.4, i200: 2.7 },
    { voltage: 30, i1000: 13.5, i800: 10.8, i600: 8.1, i400: 5.4, i200: 2.7 },
    { voltage: 35, i1000: 13.5, i800: 10.8, i600: 8.1, i400: 5.4, i200: 2.7 },
    { voltage: 40, i1000: 13.5, i800: 10.8, i600: 8.1, i400: 5.4, i200: 2.7 },
    { voltage: 42, i1000: 13.4, i800: 10.7, i600: 8.0, i400: 5.3, i200: 2.6 },
    { voltage: 43, i1000: 13.2, i800: 10.5, i600: 7.8, i400: 5.1, i200: 2.4 },
    { voltage: 44, i1000: 12.8, i800: 10.0, i600: 7.3, i400: 4.7, i200: 2.1 },
    { voltage: 45, i1000: 12.0, i800: 9.2, i600: 6.5, i400: 4.0, i200: 1.6 },
    { voltage: 46, i1000: 10.5, i800: 7.8, i600: 5.2, i400: 2.8, i200: 0.8 },
    { voltage: 47, i1000: 7.5, i800: 5.5, i600: 3.2, i400: 1.2, i200: 0.2 },
    { voltage: 48, i1000: 3.0, i800: 2.0, i600: 0.8, i400: 0.1, i200: 0 },
    { voltage: 49, i1000: 0.5, i800: 0.2, i600: 0, i400: 0, i200: 0 },
    { voltage: 50, i1000: 0, i800: 0, i600: 0, i400: 0, i200: 0 },
    { voltage: 51, i1000: 0, i800: 0, i600: 0, i400: 0, i200: 0 }
  ];

  // Data points for temperature curves
  const temperatureData = [
    { voltage: 0, t15: 13.5, t25: 13.0, t40: 12.5, t55: 12.0, t70: 14.0 },
    { voltage: 5, t15: 13.5, t25: 13.0, t40: 12.5, t55: 12.0, t70: 14.0 },
    { voltage: 10, t15: 13.5, t25: 13.0, t40: 12.5, t55: 12.0, t70: 14.0 },
    { voltage: 15, t15: 13.5, t25: 13.0, t40: 12.5, t55: 12.0, t70: 14.0 },
    { voltage: 20, t15: 13.5, t25: 13.0, t40: 12.5, t55: 12.0, t70: 14.0 },
    { voltage: 25, t15: 13.5, t25: 13.0, t40: 12.5, t55: 12.0, t70: 14.0 },
    { voltage: 30, t15: 13.5, t25: 13.0, t40: 12.5, t55: 12.0, t70: 14.0 },
    { voltage: 35, t15: 13.5, t25: 13.0, t40: 12.5, t55: 12.0, t70: 14.0 },
    { voltage: 40, t15: 13.5, t25: 13.0, t40: 12.5, t55: 12.0, t70: 14.0 },
    { voltage: 42, t15: 13.4, t25: 12.9, t40: 12.4, t55: 11.9, t70: 13.9 },
    { voltage: 43, t15: 13.2, t25: 12.7, t40: 12.2, t55: 11.7, t70: 13.7 },
    { voltage: 44, t15: 12.8, t25: 12.3, t40: 11.8, t55: 11.3, t70: 13.3 },
    { voltage: 45, t15: 12.0, t25: 11.5, t40: 11.0, t55: 10.5, t70: 12.5 },
    { voltage: 46, t15: 10.5, t25: 10.0, t40: 9.5, t55: 9.0, t70: 11.0 },
    { voltage: 47, t15: 7.5, t25: 7.0, t40: 6.5, t55: 6.0, t70: 8.0 },
    { voltage: 48, t15: 3.0, t25: 2.8, t40: 2.5, t55: 2.2, t70: 3.2 },
    { voltage: 49, t15: 0.5, t25: 0.4, t40: 0.3, t55: 0.2, t70: 0.6 },
    { voltage: 50, t15: 0, t25: 0, t40: 0, t55: 0, t70: 0 },
    { voltage: 51, t15: 0, t25: 0, t40: 0, t55: 0, t70: 0 }
  ];

  return (
    <div className="w-full bg-white p-6 space-y-8">
      {/* First Chart - Irradiance */}
      <div className="h-96 relative">
        <h2 className="text-xl font-bold text-blue-600 text-center mb-6">
          IV CURVE AT MULTIPLE IRRADIANCE
        </h2>
        
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={irradianceData}
            margin={{ top: 20, right: 30, left: 60, bottom: 60 }}
          >
            {/* No grid for irradiance chart */}
            
            <XAxis 
              dataKey="voltage"
              domain={[0, 51]}
              type="number"
              scale="linear"
              ticks={[0, 9, 17, 26, 34, 43, 51]}
              axisLine={{ stroke: '#000', strokeWidth: 2 }}
              tickLine={{ stroke: '#000' }}
              tick={{ fontSize: 12, fill: '#000' }}
              label={{ 
                value: 'VOLTAGE[V]', 
                position: 'insideBottom', 
                offset: -5,
                style: { textAnchor: 'middle', fontSize: '14px', fontWeight: 'bold' }
              }}
            />
            
            <YAxis 
              domain={[0, 15]}
              ticks={[0, 3, 6, 9, 12, 15]}
              axisLine={{ stroke: '#000', strokeWidth: 2 }}
              tickLine={{ stroke: '#000' }}
              tick={{ fontSize: 12, fill: '#000' }}
              label={{ 
                value: 'CURRENT[A]', 
                angle: -90, 
                position: 'insideLeft',
                style: { textAnchor: 'middle', fontSize: '14px', fontWeight: 'bold' }
              }}
            />
            
            <Line type="monotone" dataKey="i1000" stroke="#4169E1" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="i800" stroke="#DAA520" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="i600" stroke="#DC143C" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="i400" stroke="#FF8C00" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="i200" stroke="#32CD32" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
        
        {/* Labels for irradiance chart */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute" style={{ top: '80px', left: '300px', color: '#4169E1', fontWeight: 'bold', fontSize: '12px' }}>
            1000W/M2
          </div>
          <div className="absolute" style={{ top: '105px', left: '300px', color: '#DAA520', fontWeight: 'bold', fontSize: '12px' }}>
            800W/M2  
          </div>
          <div className="absolute" style={{ top: '130px', left: '300px', color: '#DC143C', fontWeight: 'bold', fontSize: '12px' }}>
            600W/M2
          </div>
          <div className="absolute" style={{ top: '155px', left: '300px', color: '#FF8C00', fontWeight: 'bold', fontSize: '12px' }}>
            400W/M2
          </div>
          <div className="absolute" style={{ top: '180px', left: '300px', color: '#32CD32', fontWeight: 'bold', fontSize: '12px' }}>
            200W/M2
          </div>
        </div>
      </div>

      {/* Second Chart - Temperature */}
      <div className="h-96 relative">
        <h2 className="text-xl font-bold text-blue-600 text-center mb-6">
          IV CURVE AT MULTIPLE TEMPERATURE
        </h2>
        
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={temperatureData}
            margin={{ top: 20, right: 30, left: 60, bottom: 60 }}
          >
            {/* No grid for temperature chart */}
            
            <XAxis 
              dataKey="voltage"
              domain={[0, 51]}
              type="number"
              scale="linear"
              ticks={[0, 9, 17, 26, 34, 43, 51]}
              axisLine={{ stroke: '#000', strokeWidth: 2 }}
              tickLine={{ stroke: '#000' }}
              tick={{ fontSize: 12, fill: '#000' }}
              label={{ 
                value: 'VOLTAGE[V]', 
                position: 'insideBottom', 
                offset: -5,
                style: { textAnchor: 'middle', fontSize: '14px', fontWeight: 'bold' }
              }}
            />
            
            <YAxis 
              domain={[0, 15]}
              ticks={[0, 3, 6, 9, 12, 15]}
              axisLine={{ stroke: '#000', strokeWidth: 2 }}
              tickLine={{ stroke: '#000' }}
              tick={{ fontSize: 12, fill: '#000' }}
              label={{ 
                value: 'CURRENT[A]', 
                angle: -90, 
                position: 'insideLeft',
                style: { textAnchor: 'middle', fontSize: '14px', fontWeight: 'bold' }
              }}
            />
            
            <Line type="monotone" dataKey="t15" stroke="#4169E1" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="t25" stroke="#DAA520" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="t40" stroke="#DC143C" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="t55" stroke="#FF1493" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="t70" stroke="#32CD32" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
        
        {/* Inline labels next to each line in black - positioned exactly like the image */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Blue line with T=15°C label */}
          <div className="absolute flex items-center" style={{ top: '60px', left: '180px' }}>
            <div className="w-16 h-0.5" style={{ backgroundColor: '#4169E1' }}></div>
            <span className="ml-3 text-black font-bold" style={{ fontSize: '14px' }}>T=15°C</span>
          </div>
          
          {/* Yellow line with T=25°C label */}
          <div className="absolute flex items-center" style={{ top: '85px', left: '180px' }}>
            <div className="w-16 h-0.5" style={{ backgroundColor: '#DAA520' }}></div>
            <span className="ml-3 text-black font-bold" style={{ fontSize: '14px' }}>T=25°C</span>
          </div>
          
          {/* Red line with T=40°C label */}
          <div className="absolute flex items-center" style={{ top: '110px', left: '180px' }}>
            <div className="w-16 h-0.5" style={{ backgroundColor: '#DC143C' }}></div>
            <span className="ml-3 text-black font-bold" style={{ fontSize: '14px' }}>T=40°C</span>
          </div>
          
          {/* Pink line with T=55°C label */}
          <div className="absolute flex items-center" style={{ top: '135px', left: '180px' }}>
            <div className="w-16 h-0.5" style={{ backgroundColor: '#FF1493' }}></div>
            <span className="ml-3 text-black font-bold" style={{ fontSize: '14px' }}>T=55°C</span>
          </div>
          
          {/* Green line with T=70°C label */}
          <div className="absolute flex items-center" style={{ top: '160px', left: '180px' }}>
            <div className="w-16 h-0.5" style={{ backgroundColor: '#32CD32' }}></div>
            <span className="ml-3 text-black font-bold" style={{ fontSize: '14px' }}>T=70°C</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IVCurveChart;