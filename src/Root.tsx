import React from 'react';
import {Composition} from 'remotion';
import {Montir} from './Montir';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="Montir"
				component={Montir}
				durationInFrames={1530}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{}}
			/>
		</>
	);
};
