import { memo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import CorporateDonut from '../CorporateDonut';

const CHART_HEIGHTS = {
  LARGE: 260,
  SMALL: 180
};

const DONUT_SIZES = {
  LARGE: 180,
  SMALL: 150
};



const BAR_CONFIG = {
  margin: { left: -20 },
  fill: '#7c3aed'
};

const ChartsGrid = memo(({ 
  freqByEmployee, 
  spendByCategory, 
  compliance, 
  co2ByDestination, 
  colors, 
  onSliceClick 
}) => (
  <>
    <div className="grid grid-cols-2 gap-4">
      <div className="elevated p-4">
        <h4 className="font-semibold mb-2">Travel frequency by employee</h4>
        <div style={{ width: '100%', height: CHART_HEIGHTS.LARGE }}>
          <ResponsiveContainer width="100%" height={CHART_HEIGHTS.LARGE}>
            <BarChart data={freqByEmployee} margin={BAR_CONFIG.margin}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="trips" fill={BAR_CONFIG.fill} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="elevated p-4">
        <h4 className="font-semibold mb-2">Spend breakdown</h4>
        <div className="flex items-center justify-center" style={{ height: CHART_HEIGHTS.LARGE }}>
          <CorporateDonut 
            data={spendByCategory} 
            colors={colors} 
            size={DONUT_SIZES.LARGE} 
            onSliceClick={onSliceClick} 
          />
        </div>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-4 mt-4">
      <div className="elevated p-4">
        <h4 className="font-semibold mb-2">Policy compliance</h4>
        <div className="flex items-center justify-center" style={{ height: CHART_HEIGHTS.SMALL }}>
          <CorporateDonut data={compliance} colors={colors} size={DONUT_SIZES.SMALL} />
        </div>
      </div>

      <div className="elevated p-4">
        <h4 className="font-semibold mb-2">ESG / CO₂ (estimate)</h4>
        <div className="flex items-center justify-center" style={{ height: CHART_HEIGHTS.SMALL }}>
          <CorporateDonut 
            data={co2ByDestination} 
            colors={colors} 
            size={DONUT_SIZES.SMALL} 
            onSliceClick={onSliceClick} 
          />
        </div>
      </div>
    </div>
  </>
));

ChartsGrid.displayName = 'ChartsGrid';

export default ChartsGrid;